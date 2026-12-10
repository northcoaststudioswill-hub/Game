// Unquiet · Stage: the cast as a band, for music videos. Pick who is up there and what they do, set the tempo (or load
// a song and set where its first beat lands), and every loop stays on the beat. Shots cut on the bar; lights pulse with it.
import * as THREE from './three.module.min.js';
import { buildCharacter, ARM_A, fistGeo } from './si-build.js';
import { G, surfMat } from './si-mat.js';
import { Actor } from './si-anim.js';
import { CLIPS, PERFORM, POSES } from './si-clips.js';
import { SONG_WORDS } from './songwords.js';
import { PAGES } from './lyrics.js';
import { halcyon, torchbearers, watchers, sky } from './vista.js';
import { CAST, VELL, MERETH, CORRA, ISMAY, AUREL, STILLED, HOLLIS } from './cast.js';

const $ = id => document.getElementById(id), cv = $('c');
const PEOPLE = [['Ode', CAST[0]], ['Calder', CAST[1]], ['Pell', CAST[5]], ['Sable', CAST[6]], ['Citizen', CAST[4]], ['Orsolo', CAST[3]], ['Hollis', HOLLIS],
  ['Vell', VELL], ['Mereth', MERETH], ['Corra', CORRA], ['Aurel', AUREL], ['Ismay', ISMAY], ['A Stilled', STILLED]];
const WEAP = { torch: 'rattle', antlers: 'horns', bell: 'bass', pike: 'mic', hooks: 'cym' };
const PROPS = s => s.who === 'Ode' ? [['mic', 'Mic'], ['redmic', 'Lamp mic'], ['torch', 'The Torch'], ['antlers', "Kesh's antlers"], ['pike', 'The Wick Pike'], ['bell', 'The Bellbreaker'], ['hooks', 'The Wire Hooks'], ['none', 'Nothing']] : [['own', 'Their own'], ['mic', 'Mic'], ['redmic', 'Lamp mic'], ['none', 'Nothing']];
const ROLES = { lead: 'Out front', groove: 'Beside', drums: 'Drums', keys: 'Keys', off: 'Off stage' };
const movesFor = role => role === 'off' ? ['auto'] : ['auto'].concat(movesFor0(role));
const movesFor0 = role => role === 'drums' ? PERFORM.filter(k => CLIPS[k].role === 'drums').concat(['seated'])
  : role === 'keys' ? PERFORM.filter(k => CLIPS[k].role === 'keys' || CLIPS[k].role === 'groove')
    : PERFORM.filter(k => CLIPS[k].role === 'groove' || CLIPS[k].role === 'lead').concat(POSES.filter(k => CLIPS[k].role === 'pose'));
const NAMES = { auto: 'Follow the song', nod: 'Nod', bounce: 'Bounce', sway: 'Sway', stomp: 'Stomp', march: 'March', headbang: 'Headbang', fistPump: 'Fist pump', armsUp: 'Arms up', clapUp: 'Clap overhead', wave: 'Wave',
  jump: 'Jump', spin: 'Spin', scream: 'Lean back', torchHigh: 'Torch high', torchMarch: 'Torch march', freefall: 'Freefall', sing: 'Sing', belt: 'Belt it out', build: 'Build and drop', keys: 'Play keys', drums: 'Play drums', drumFill: 'Drum fill', seated: 'Sit (still)',
  pPoint: 'Pose: point', pKneel: 'Pose: kneel', pWide: 'Pose: arms wide', pHunch: 'Pose: hunched', pFist: 'Pose: fist up', pSit: 'Pose: sit', pBack: 'Pose: over the shoulder', pSky: 'Pose: look up', pWard: 'Pose: ward off', pAntlers: 'Pose: antlers low', pLetter: 'Pose: reading a letter' };

/* ---------- renderer, camera ---------- */
const COARSE = matchMedia('(pointer: coarse)').matches; // a phone or tablet: fewer pixels, no multisampling, so the band keeps up
let PR = Math.min(devicePixelRatio || 1, COARSE ? 1.5 : 2);
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !COARSE, stencil: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x050608);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 900);
function resize() { renderer.setPixelRatio(PR); renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.__ox = null; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ---------- the stage ---------- */
const envU = { uControl: { value: -1 }, uSeize: { value: 0 }, uDesat: { value: 0 } };
const mats = {}; const mat = col => mats[col] || (mats[col] = surfMat(envU, new THREE.Color(col).toArray()));
function mk(geo, col, x, y, z, parent = scene) {
  const n = geo.attributes.position.count, c = new Float32Array(n * 4).fill(1), f = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { f[i * 4 + 1] = 7; f[i * 4 + 2] = 9; }
  geo.setAttribute('aCol', new THREE.BufferAttribute(c, 4)); geo.setAttribute('aFx', new THREE.BufferAttribute(f, 4));
  const m = new THREE.Mesh(geo, mat(col)); m.position.set(x, y, z); parent.add(m); return m;
}
const add = (geo, m, x, y, z, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };
const glow = (col, op = .5) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
const FLOOR = mk(new THREE.PlaneGeometry(80, 80), 0x1a1b1d, 0, 0, 0); FLOOR.rotation.x = -Math.PI / 2;
mk(new THREE.BoxGeometry(12, .32, 6.4), 0x2a2a2c, 0, .16, -.6);           // the riser
const SET = new THREE.Group(); scene.add(SET); // the built stage: wall, truss, lip; hidden out in the open dark
mk(new THREE.BoxGeometry(12.4, .06, .12), 0x8a7a5a, 0, .33, 2.62, SET);       // its brass lip
mk(new THREE.BoxGeometry(20, 9, .4), 0x141416, 0, 4.5, -5.2, SET);            // back wall
for (const x of [-6.6, 6.6]) mk(new THREE.BoxGeometry(.3, 7.4, .3), 0x3a3a3e, x, 3.7, -3.4, SET); // truss legs
mk(new THREE.BoxGeometry(13.5, .3, .3), 0x3a3a3e, 0, 7.3, -3.4, SET); mk(new THREE.BoxGeometry(13.5, .3, .3), 0x3a3a3e, 0, 7.3, 1.6, SET);
// the Static's mark on the back wall: a broken teal ring with a spark through it
const mark = new THREE.Group(); mark.position.set(0, 4.6, -4.95); SET.add(mark);
{ const ring = add(new THREE.RingGeometry(1.5, 1.66, 64, 1, .5, Math.PI * 2 - 1), glow(0x3fd6c8, .7), 0, 0, 0, mark); ring.rotation.z = Math.PI / 2 + .5;
  const bolt = new THREE.Shape(); bolt.moveTo(-.2, 1.1); bolt.lineTo(.25, .1); bolt.lineTo(-.05, .1); bolt.lineTo(.2, -1.1); bolt.lineTo(-.3, -.05); bolt.lineTo(0, -.05); bolt.closePath();
  add(new THREE.ShapeGeometry(bolt), glow(0x3fd6c8, .7), 0, 0, .01, mark); }
// bulbs along the front truss: they chase on the beat
const bulbs = []; for (let i = 0; i < 18; i++) bulbs.push(add(new THREE.SphereGeometry(.07, 8, 6), glow(0xffd49a, .9), -6.2 + i * 12.4 / 17, 7.08, 1.6, SET));
// beams from the back truss, and where they land
const beamGeo = new THREE.ConeGeometry(1.4, 7.2, 24, 1, true); beamGeo.translate(0, -3.6, 0);
const beams = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(-5 + i * 2, 7.15, -3.4); scene.add(g); const m = add(beamGeo, glow(0x3fd6c8, .07), 0, 0, 0, g); m.material.side = THREE.DoubleSide;
  const pool = add(new THREE.CircleGeometry(1.2, 32), glow(0x3fd6c8, .16), 0, .35, 0); pool.rotation.x = -Math.PI / 2; beams.push({ g, m, pool, i }); }
// haze: soft layers hanging behind the band
const hazeTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 70, 4, 32, 70, 60); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 128); return new THREE.CanvasTexture(c); })();
const hazes = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(18, 6), new THREE.MeshBasicMaterial({ map: hazeTex, color: 0x3fd6c8, transparent: true, opacity: .06, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(0, 2.2 + i * .5, -4.4 + i * .9); scene.add(m); hazes.push(m); }

/* ---------- the open dark: no walls, a blue haze, and out in it, as far as you can see, pairs of red eyes watching ---------- */
const DARK = new THREE.Group(); DARK.visible = false; scene.add(DARK);
const watch = watchers({ seed: 7, n: 280, eye: .34, keepClear: (x, z) => z > 4 && Math.abs(x) < 9 }); DARK.add(watch); const eyes = watch.userData.eyes;
// the signal tower roof: the band up where the Static keep their lamp, all of Halcyon below, and the Spire
const ROOF = new THREE.Group(); ROOF.visible = false; scene.add(ROOF);
const city = halcyon({ seed: 11 }); city.position.set(10, -48, -165); city.rotation.y = .4; ROOF.add(city); ROOF.add(sky([.006, .01, .025], [.13, .16, .24]));
{ const pm = [[0, .45, -3.9, 12.4, .9, .25], [-6.1, .45, -.6, .25, .9, 6.6], [6.1, .45, -.6, .25, .9, 6.6]]; for (const [x, y, z, w, h, d] of pm) mk(new THREE.BoxGeometry(w, h, d), 0x2c2d30, x, y, z, ROOF);
  mk(new THREE.BoxGeometry(.18, 7, .18), 0x34363a, -5.2, 3.8, -3.4, ROOF); mk(new THREE.BoxGeometry(.7, .55, .7), 0x26282b, -5.2, 7.5, -3.4, ROOF); // the mast, and the lamp's cage
  ROOF.add(add(new THREE.SphereGeometry(.32, 14, 10), glow(0x3fe6d4, .95), -5.2, 7.55, -3.4, ROOF)); }
const STATIC = torchbearers([...[0, 1, 2, 3, 4, 5].map(i => [-6.8 - (i % 2) * 1.1, 1.8 - i * 1.05, .5 + i * .05]), ...[0, 1, 2, 3, 4, 5].map(i => [6.8 + (i % 2) * 1.1, 1.8 - i * 1.05, -.5 - i * .05])]); STATIC.visible = false; scene.add(STATIC);
const dust = (() => { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 16; p[i * 3 + 1] = Math.random() * 6; p[i * 3 + 2] = (Math.random() - .5) * 12; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfe0ff, size: .035, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(m); return m; })();
let setting = 'stage';
function setSetting(k) { setting = k; SET.visible = k === 'stage'; DARK.visible = k === 'dark'; ROOF.visible = k === 'roof'; FLOOR.scale.set(k === 'roof' ? 12.6 / 80 : 1, k === 'roof' ? 7.6 / 80 : 1, 1); FLOOR.position.z = k === 'roof' ? -.6 : 0; scene.fog = k === 'roof' ? new THREE.Fog(0x1c2538, 80, 520) : null; if (k === 'roof') setLook('static'); document.querySelectorAll('#sets button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); if (k === 'dark') setLook('deep'); }

/* ---------- props: what the band plays, kept simple so the bodies carry the performance ---------- */
const PROP = { wood: 0x5a3a24, chrome: 0x9a9a9e, skin: 0xd8d0bc, shell: 0x3a2a4a, brass: 0xb08a40, dark: 0x1c1c20, key: 0xe8e4d8 };
function drumKit() {
  const g = new THREE.Group(); scene.add(g); const cyl = (r, h, s = 20) => new THREE.CylinderGeometry(r, r, h, s);
  mk(cyl(.2, .06), PROP.dark, 0, .47, 0, g); mk(cyl(.03, .45, 8), PROP.chrome, 0, .22, 0, g);                       // stool
  const bd = mk(cyl(.32, .36), PROP.shell, 0, .66, .82, g); bd.rotation.x = Math.PI / 2;                              // bass drum
  mk(cyl(.31, .01), PROP.skin, 0, .66, 1.01, g).rotation.x = Math.PI / 2;
  mk(cyl(.17, .14), PROP.shell, -.32, .7, .5, g); mk(cyl(.17, .01), PROP.skin, -.32, .775, .5, g);                  // snare
  for (const [x, z] of [[-.16, .72], [.2, .72]]) { const t = mk(cyl(.13, .16), PROP.shell, x, 1.07, z, g); t.rotation.x = -.35; }   // rack toms
  mk(cyl(.2, .3), PROP.shell, .52, .55, .52, g); mk(cyl(.2, .01), PROP.skin, .52, .705, .52, g);                    // floor tom
  mk(cyl(.015, .95, 6), PROP.chrome, -.6, .48, .55, g); for (const y of [.93, .96]) mk(new THREE.CylinderGeometry(.18, .18, .01, 24), PROP.brass, -.6, y, .55, g); // hi-hat
  mk(cyl(.015, 1.35, 6), PROP.chrome, .7, .67, .95, g); const cr = mk(new THREE.CylinderGeometry(.27, .27, .01, 28), PROP.brass, .7, 1.36, .95, g); cr.rotation.x = .3; // crash
  mk(cyl(.015, 1.25, 6), PROP.chrome, -.75, .62, 1.0, g); const rd = mk(new THREE.CylinderGeometry(.24, .24, .01, 28), PROP.brass, -.75, 1.26, 1.0, g); rd.rotation.x = .25;
  for (const [x, z] of [[-.45, .3], [.5, .45]]) { mk(new THREE.CylinderGeometry(.004, .004, 1.6, 4), PROP.dark, x, 2.95, z, g); mk(new THREE.ConeGeometry(.12, .1, 14, 1, true), PROP.dark, x, 2.13, z, g); g.add(add(new THREE.SphereGeometry(.045, 10, 8), glow(0xffd9a0, 1), x, 2.08, z, g)); }
  return g;
}
function keyStand() {
  const g = new THREE.Group(); scene.add(g);
  for (const s of [-1, 1]) for (const r of [.5, -.5]) mk(new THREE.BoxGeometry(.04, 1.05, .04), PROP.chrome, s * .45, .45, .55, g).rotation.z = s * r;
  mk(new THREE.BoxGeometry(1.62, .08, .34), PROP.dark, 0, .9, .58, g); mk(new THREE.BoxGeometry(1.52, .03, .16), PROP.key, 0, .955, .5, g);
  for (let i = 0; i < 21; i++) if (i % 7 !== 2 && i % 7 !== 6) mk(new THREE.BoxGeometry(.035, .025, .09), PROP.dark, -.76 + i * .0724 + .036, .975, .47, g);
  return g;
}
// a handheld mic, closed in the right fist (the hand swaps to a fist sculpt while it holds one), so any of the cast can take the song
const handMesh = a => a.rig.by.handR.children.find(o => o.isMesh && (o.geometry === a.built.geo.hand || o.geometry === FISTG));
let FISTG = null;
function handMic(a, red) {
  if (a.handMic && a.handMic.red === red) return a.handMic; if (a.handMic) a.handMic.parent.remove(a.handMic);
  const hm = handMesh(a), g = new THREE.Group(); g.position.set(-.022, -.09, 0); g.rotation.x = Math.PI / 2; (hm || a.rig.by.handR).add(g); // +y of the group runs out of the fist on the thumb side
  mk(new THREE.CylinderGeometry(.021, .015, .2, 10), red ? 0x2fb8ac : PROP.dark, 0, .03, 0, g); g.red = red;
  if (red) { const ring = add(new THREE.TorusGeometry(.024, .005, 6, 16), glow(0x3fd6c8, .95), 0, .115, 0, g); ring.rotation.x = Math.PI / 2; } // a band of the lamp's light under the grille
  mk(new THREE.CylinderGeometry(.03, .022, .03, 12), PROP.chrome, 0, .14, 0, g);
  const h = mk(new THREE.SphereGeometry(.04, 12, 10), PROP.chrome, 0, .18, 0, g); h.scale.y = 1.1; g.traverse(o => o.frustumCulled = false); a.handMic = g; return g;
}
function fist(a, on) { const hm = handMesh(a); if (!hm) return; if (on && !FISTG) FISTG = fistGeo(); hm.geometry = on ? FISTG : a.built.geo.hand; }
function holdProp(s) { const a = s.a; if (!a) return; const pr = s.prop;
  if (a.def.prop === 'rattle') a.setWeapon(WEAP[pr] || 'none'); else if (a.mesh.prop) a.mesh.prop.visible = pr === 'own';
  const mic = pr === 'mic' || pr === 'redmic'; if (mic) handMic(a, pr === 'redmic').visible = true; else if (a.handMic) a.handMic.visible = false; fist(a, mic); s.micW = 0; }

// The grip: whenever a move brings the mic hand up near the face, the arm is bent (two-bone IK, after the animation) to put the fist
// just under the chin with the grille at the lips, angled up into the mouth the way a singer holds one. Further off, the move is left alone.
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _n = new THREE.Vector3(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _wq = new THREE.Quaternion();
const wpos = (o, v) => o.getWorldPosition(v);
function turnWorld(bone, q) { bone.parent.getWorldQuaternion(_pq); bone.getWorldQuaternion(_wq); bone.quaternion.copy(_pq.invert().multiply(q).multiply(_wq)); bone.updateMatrixWorld(true); }
function reach(B, T) { // move the wrist to T: open or close the elbow to the right span, then swing the upper arm onto the line
  const S = wpos(B.uarmR, new THREE.Vector3()), E = wpos(B.farmR, new THREE.Vector3()), W = wpos(B.handR, new THREE.Vector3());
  const a = S.distanceTo(E), b = E.distanceTo(W), d = Math.min(a + b - .002, Math.max(Math.abs(a - b) + .002, S.distanceTo(T)));
  _n.crossVectors(_a.subVectors(E, S), _b.subVectors(W, E)); if (_n.lengthSq() < 1e-9) _n.set(1, 0, 0); _n.normalize();
  const cur = _a.subVectors(S, E).angleTo(_b.subVectors(W, E)), want = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b))));
  turnWorld(B.farmR, _q.setFromAxisAngle(_n, cur - want));
  if (Math.abs(wpos(B.handR, _c).distanceTo(S) - d) > .01) turnWorld(B.farmR, _q.setFromAxisAngle(_n, 2 * (want - cur)));
  wpos(B.handR, _c); turnWorld(B.uarmR, _q.setFromUnitVectors(_a.subVectors(_c, S).normalize(), _b.subVectors(T, S).normalize()));
}
function micGrip(s, dt) {
  const a = s.a, mic = a.handMic; if (!mic || !mic.visible) return; const B = a.rig.by; a.group.updateMatrixWorld(true);
  const hmw = B.head.matrixWorld, up = new THREE.Vector3().setFromMatrixColumn(hmw, 1).normalize(), fw = new THREE.Vector3().setFromMatrixColumn(hmw, 2).normalize();
  const lips = new THREE.Vector3(0, .012, .1).applyMatrix4(hmw), near = wpos(B.handR, new THREE.Vector3()).distanceTo(lips);
  const goal = near < .5 ? 1 : near > .75 ? 0 : 1 - (near - .5) / .25; s.micW = (s.micW || 0) + (goal - (s.micW || 0)) * Math.min(1, dt * 8); const w = s.micW; if (w < .01) return;
  const dir = up.clone().multiplyScalar(.78).addScaledVector(fw, -.62).normalize(); // grip to grille: up and back, into the mouth
  const grip = lips.clone().addScaledVector(fw, .045).addScaledVector(dir, -.17);
  for (let it = 0; it < 3; it++) { // the fist sits a hand's length past the wrist, so aim the wrist, turn the hand, and correct
    const F = wpos(mic, new THREE.Vector3()), W = wpos(B.handR, new THREE.Vector3()), T = W.clone().add(grip.clone().sub(F).multiplyScalar(w));
    reach(B, T);
    const ax = new THREE.Vector3(0, 1, 0).transformDirection(mic.matrixWorld), q = new THREE.Quaternion().setFromUnitVectors(ax, ax.clone().lerp(dir, w).normalize()); turnWorld(B.handR, q);
  }
}

function micStand() { const g = new THREE.Group(); scene.add(g); mk(new THREE.CylinderGeometry(.16, .18, .03, 16), PROP.dark, 0, .35, .55, g); mk(new THREE.CylinderGeometry(.013, .013, 1.25, 6), PROP.chrome, 0, .95, .55, g);
  const h = mk(new THREE.CylinderGeometry(.022, .016, .16, 10), PROP.dark, 0, 1.6, .48, g); h.rotation.x = .9; mk(new THREE.SphereGeometry(.034, 10, 8), PROP.chrome, 0, 1.65, .42, g); return g; }

/* ---------- the band ---------- */
const BUILT = {}; let bpm = 120, clock = 0, internalT = 0, lastBeat = -1, pulse = 0, downbeat = 0, audio = null, actx = null, dest = null, ready = false;
const slots = [
  { seedI: 0, sings: true, who: 'Ode', role: 'lead', move: 'auto', prop: 'redmic', mic: false },
  { seedI: 3, who: 'Sable', role: 'drums', move: 'auto', prop: 'own', mic: false },
  { seedI: 5, who: 'Pell', role: 'off', move: 'auto', prop: 'own', mic: false }
];
async function built(who) { if (!BUILT[who]) BUILT[who] = await buildCharacter(PEOPLE.find(p => p[0] === who)[1], m => { const el = $('msg'); if (el) el.textContent = `${who}: ${m}`; }); return BUILT[who]; }
function dropActor(s) { const a = s.a; if (!a) return; scene.remove(a.group); a.echo.forEach(e => scene.remove(e.g)); if (a.trail && a.trail.m) scene.remove(a.trail.m); s.a = null; }
function dropProps(s) { for (const k of ['kit', 'keys', 'mic']) if (s[k]) { scene.remove(s[k]); s[k] = null; } }
function place() { // where everybody stands follows from who is doing what
  const leads = slots.filter(s => s.role === 'lead' && s.a), grooves = slots.filter(s => s.role === 'groove' && s.a);
  leads.forEach((s, i) => { s.x = (i - (leads.length - 1) / 2) * 2.2; s.z = 1.2; s.yaw = 0; });
  grooves.forEach((s, i) => { s.x = (i % 2 ? 1 : -1) * (2.7 + Math.floor(i / 2) * 1.4); s.z = .7; s.yaw = (i % 2 ? -1 : 1) * .25; });
  let dn = 0, kn = 0; for (const s of slots) if (s.a && s.role === 'drums') { s.x = -2.6 + dn++ * 5.2; s.z = -1.9; s.yaw = .3 * (s.x < 0 ? 1 : -1); } else if (s.a && s.role === 'keys') { s.x = 2.8 - kn++ * 5.6; s.z = -1.5; s.yaw = -.3 * (s.x > 0 ? 1 : -1); }
  for (const s of slots) { if (!s.a) continue; const a = s.a; a.x = s.x; a.z = s.z; a.yaw = s.yaw; a.sink = -.32; // standing on the riser
    dropProps(s);
    if (s.role === 'drums') { s.kit = drumKit(); s.kit.position.set(s.x, .32, s.z); s.kit.rotation.y = s.yaw; }
    if (s.role === 'keys') { s.keys = keyStand(); s.keys.position.set(s.x, .32, s.z); s.keys.rotation.y = s.yaw; }
    if (s.role === 'lead' && s.mic) { s.mic = micStand(); s.mic.position.set(s.x, 0, s.z); s.mic.rotation.y = s.yaw; } }
}
function startMove(s, fade = .25) {
  const a = s.a; if (!a) return; const m = s.move === 'auto' ? autoMove(s, Math.floor(clock / (60 / bpm) / 4)) : s.move; s.cur = m;
  a.stopMoves(fade); const c = CLIPS[m]; if (!c) return;
  if (c.loop) a.perform(m, bpm, clock, fade); else a.play(m, { fade: .3 });
}
// "Follow the song": what each performer does comes from how loud the song is around this bar
const AUTO = {
  lead: [['sing', 'sway', 'sing', 'nod'], ['sing', 'belt', 'sing', 'bounce'], ['belt', 'fistPump', 'jump', 'sing', 'armsUp', 'headbang']],
  groove: [['nod', 'sway'], ['bounce', 'stomp', 'clapUp', 'march'], ['headbang', 'jump', 'armsUp', 'fistPump']],
  drums: [['drums'], ['drums'], ['drums']], keys: [['keys'], ['keys'], ['keys']] };
function barLevel(bar) { if (!song || !song.bars.length) return 1; const e = song.bars[Math.max(0, Math.min(song.bars.length - 1, bar))]; return e < .3 ? 0 : e < .7 ? 1 : 2; }
function autoMove(s, bar) {
  const L = barLevel(bar), nx = barLevel(bar + 1), pool = (AUTO[s.role] || AUTO.groove)[L];
  if (s.role === 'drums') return (nx > L || bar % 8 === 7) && bar >= 0 ? 'drumFill' : 'drums';
  if (s.role === 'lead' && nx === 2 && L < 2 && song) return 'build';
  let m = pool[((bar >> 1) * 7 + s.seedI) % pool.length]; if (m === 'armsUp' && s.prop === 'torch') m = 'torchHigh'; return m;
}
async function setWho(i, who) {
  const s = slots[i]; s.who = who; dropActor(s); dropProps(s); if (s.role === 'off') { place(); return; }
  const b = await built(who); if (s.who !== who) return; const a = new Actor(b, scene); s.a = a; a.echoAmt = 0;
  holdProp(s);
  place(); startMove(s, .01);
}
function setRole(i, role) { const s = slots[i]; const was = s.role; s.role = role; if (role === 'lead') s.sings = true; const ok = movesFor(role); if (!ok.includes(s.move)) s.move = ok[0];
  if (role === 'off') { dropActor(s); dropProps(s); place(); } else if (was === 'off' || !s.a) setWho(i, s.who); else { place(); startMove(s); } renderSlots(); }
function renderSlots() {
  $('slots').innerHTML = slots.map((s, i) => `<div class="slot"><div class="r"><select data-k="who" data-i="${i}">${PEOPLE.map(p => `<option${p[0] === s.who ? ' selected' : ''}>${p[0]}</option>`).join('')}</select>
    <select data-k="role" data-i="${i}">${Object.entries(ROLES).map(([k, n]) => `<option value="${k}"${k === s.role ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="r" style="grid-template-columns:1fr"><select data-k="move" data-i="${i}"${s.role === 'off' ? ' disabled' : ''}>${movesFor(s.role).map(k => `<option value="${k}"${k === s.move ? ' selected' : ''}>${NAMES[k] || k}</option>`).join('')}</select></div>
    <div class="r" style="grid-template-columns:auto 1fr"><label>In hand</label><select data-k="prop" data-i="${i}">${PROPS(s).map(([k, n]) => `<option value="${k}"${k === s.prop ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="row">${s.role === 'lead' ? `<button data-k="mic" data-i="${i}" class="${s.mic ? 'on' : ''}">Mic stand</button>` : ''}<button data-k="sings" data-i="${i}" class="${s.sings ? 'on' : ''}">Sings</button><button data-k="close" data-i="${i}">Close-up</button></div></div>`).join('');
  $('slots').querySelectorAll('select').forEach(el => el.onchange = () => { const i = +el.dataset.i, s = slots[i], k = el.dataset.k;
    if (k === 'prop') { s.prop = el.value; holdProp(s); }
    else if (k === 'who') { const was = s.who; s.who = el.value; if (!PROPS(s).some(p => p[0] === s.prop)) s.prop = PROPS(s)[0][0]; setWho(i, el.value); } else if (k === 'role') setRole(i, el.value); else { s.move = el.value; startMove(s); } renderSlots(); });
  $('slots').querySelectorAll('button').forEach(el => el.onclick = () => { const i = +el.dataset.i, s = slots[i], k = el.dataset.k;
    if (k === 'mic') { s.mic = !s.mic; place(); }
    else if (k === 'sings') s.sings = !s.sings;
    else if (k === 'close') { focus = i; setShot('close'); }
    renderSlots(); });
}

/* ---------- tempo and the song ---------- */
const taps = [];
$('bpm').onchange = () => { bpm = Math.max(50, Math.min(220, +$('bpm').value || 120)); $('bpm').value = bpm; for (const s of slots) if (s.a) s.a.setTempo(bpm); };
$('tap').onclick = () => { const t = performance.now() / 1000; if (taps.length && t - taps[taps.length - 1] > 2) taps.length = 0; taps.push(t); if (taps.length > 6) taps.shift();
  if (taps.length >= 3) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); bpm = Math.round(60 / d); $('bpm').value = bpm; for (const s of slots) if (s.a) s.a.setTempo(bpm); }
  if (!playing()) { const bl = 60 / bpm; internalT = Math.round(internalT / bl) * bl; } };
$('sync').onclick = () => { internalT = 0; if (audio) audio.currentTime = Math.max(0, +$('off').value || 0); lastBeat = -1; for (const s of slots) startMove(s, .05); };
const playing = () => audio && !audio.paused;
let song = null; // what listening to the song found: tempo, where beat one lands, how loud each bar is, and how much voice there is moment to moment
const FPS = 22050 / 256;
async function analyse(buf) {
  actx = actx || new AudioContext(); const data = await new Promise((ok, no) => { const r = actx.decodeAudioData(buf, ok, no); if (r && r.then) r.then(ok, no); });
  const SR = 22050, n = Math.ceil(data.duration * SR), H = 256, N = Math.floor(n / H);
  const band = async filters => { const oc = new OfflineAudioContext(1, n, SR), src = oc.createBufferSource(); src.buffer = data; let node = src;
    for (const [type, f, q] of filters) { const b = oc.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; node.connect(b); node = b; }
    node.connect(oc.destination); src.start(); return (await oc.startRendering()).getChannelData(0); };
  const rms = x => { const o = new Float32Array(N); for (let i = 0; i < N; i++) { let a = 0; for (let j = i * H; j < i * H + H; j++) a += x[j] * x[j]; o[i] = Math.sqrt(a / H); } return o; };
  const full = rms(await band([])), low = rms(await band([['lowpass', 150, .7]])), voc = rms(await band([['highpass', 280, .7], ['lowpass', 3400, .7], ['peaking', 1200, .8]]));
  // onsets: where the sound (and the kick) suddenly gets louder
  const on = new Float32Array(N); for (let i = 1; i < N; i++) on[i] = Math.max(0, Math.log(1e-4 + full[i]) - Math.log(1e-4 + full[i - 1])) + Math.max(0, Math.log(1e-4 + low[i]) - Math.log(1e-4 + low[i - 1])) * 1.4;
  { const m = new Float32Array(N); let a = 0; for (let i = 0; i < N; i++) { a += on[i] - (i >= 24 ? on[i - 24] : 0); m[i] = a / Math.min(i + 1, 24); } for (let i = 0; i < N; i++) on[i] = Math.max(0, on[i] - m[i]); }
  // tempo: the beat length that lines up with itself best, leaning towards a danceable middle
  let best = 0, bl = 0; const ac = L => { let a = 0; for (let i = 0; i + L < N; i++) a += on[i] * on[i + L]; return a / (N - L); };
  const sc = []; for (let L = Math.floor(FPS * 60 / 200) - 1; L <= Math.ceil(FPS * 60 / 60) + 1; L++) { const b = 60 * FPS / L, w = Math.exp(-.5 * (Math.log2(b / 120) / .9) ** 2), v = ac(L) * w; sc[L] = v; if (v > best) { best = v; bl = L; } }
  { const h = Math.round(bl / 2), bh = 60 * FPS / h; if (bh <= 185 && (60 * FPS / bl < 90 || ac(h) > .45 * ac(bl))) { best = sc[h] || ac(h); bl = h; } } // half-time is the usual mistake: take the faster beat when it is there
  const a0 = sc[bl - 1] || 0, a2 = sc[bl + 1] || 0, d = (a0 - a2) / (2 * (a0 - 2 * best + a2) || 1), P = bl + Math.max(-.5, Math.min(.5, d));
  let bp = 60 * FPS / P; if (Math.abs(bp - Math.round(bp)) < .35) bp = Math.round(bp); const Pf = 60 * FPS / bp;
  // where the beats fall, then which of each four is the one (the kick usually says)
  let ph = 0, pb = -1; for (let f = 0; f < Pf; f++) { let a = 0; for (let k = f; k < N; k += Pf) a += on[Math.round(k)] || 0; if (a > pb) { pb = a; ph = f; } }
  let dj = 0, db = -1; for (let j = 0; j < 4; j++) { let a = 0; for (let k = ph + j * Pf; k < N; k += 4 * Pf) a += (low[Math.round(k)] || 0) + (on[Math.round(k)] || 0) * .02; if (a > db) { db = a; dj = j; } }
  const off = ((ph + dj * Pf) / FPS) % (4 * 60 / bp);
  // how loud each bar is, ranked against the rest of the song
  const barF = 4 * Pf, nb = Math.ceil((N - (ph + dj * Pf)) / barF) + 1, raw = []; for (let b = 0; b < nb; b++) { let a = 0, c = 0; for (let i = Math.round(off * FPS + b * barF); i < Math.min(N, off * FPS + (b + 1) * barF); i++) { a += full[i]; c++; } raw.push(c ? a / c : 0); }
  const sorted = [...raw].sort((x, y) => x - y), bars = raw.map(v => sorted.indexOf(v) / Math.max(1, sorted.length - 1));
  // the voice: energy in the singing range, with the steady bed under it taken away, so syllables open the mouth
  const vs = [...voc].sort((x, y) => x - y), top = vs[Math.floor(vs.length * .97)] || 1, mouth = new Float32Array(N), W = Math.round(FPS * .45);
  for (let i = 0; i < N; i++) { let mn = 1e9; for (let j = Math.max(0, i - W); j <= Math.min(N - 1, i + W); j += 3) mn = Math.min(mn, voc[j]); const share = voc[i] / (full[i] + 1e-5);
    mouth[i] = Math.max(0, Math.min(1, (voc[i] - mn * .9) / (top * .45))) * Math.min(1, share * 1.6) * (voc[i] > top * .12 ? 1 : 0); }
  return { bpm: bp, off, bars, mouth, dur: data.duration };
}
function wordsKey(n) { return n.toLowerCase().replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function loadSong(blob, name) { if (audio) { audio.pause(); URL.revokeObjectURL(audio.src); }
  song = null; songName = name; $('tpSong').textContent = String(name || 'Song').replace(/\.[a-z0-9]{2,4}$/i, ''); $('songNote').textContent = 'Listening for the beat…';
  let had = false; try { const kept = JSON.parse(localStorage.getItem('unquiet-stage-words:' + songName) || 'null'); if (kept && kept.length) { had = true; words = kept.map(w => ({ ...w, t: w.t === null ? NaN : w.t })); renderWords(); $('lyrText').value = toLRC(); } } catch (e) { }
  const sw = SONG_WORDS[wordsKey(name)]; if (!had && sw) { $('lyrText').value = sw.lines.join('\n'); useWords($('lyrText').value); $('lyrNote').textContent = `The words of ${sw.title} are in. Press Tap timing and tap as each line starts.`; }
  blob.arrayBuffer().then(analyse).then(r => { song = r; bpm = r.bpm; $('bpm').value = Math.round(bpm * 10) / 10; $('off').value = r.off.toFixed(2); for (const s of slots) if (s.a) { s.a.setTempo(bpm); startMove(s, .1); }
    $('songNote').textContent = `Found ${Math.round(bpm)} BPM, beat one at ${r.off.toFixed(2)} s. Mouths follow the singing. If the beat feels off, tap along or nudge the numbers.`; })
    .catch(err => { console.warn(err); $('songNote').textContent = 'Could not read that song to find the beat. It will still play: tap the tempo in.'; });
  audio = new Audio(URL.createObjectURL(blob)); audio.loop = false; $('playS').disabled = false; $('playS').textContent = 'Play';
  try { actx = actx || new AudioContext(); const src = actx.createMediaElementSource(audio); src.connect(actx.destination); dest = dest || actx.createMediaStreamDestination(); src.connect(dest); } catch (err) { console.warn(err); }
  audio.onended = () => { $('playS').textContent = 'Play'; }; }
$('file').onchange = e => { const f = e.target.files[0]; if (f) loadSong(f, f.name); };
// the game's own songs: the five with words first
const GAME_SONGS = [['salt-reach', 'Salt Reach'], ['porcelain', 'Porcelain'], ['everybody-hums', 'Everybody Hums'], ['keep-my-lamp-lit', 'Keep My Lamp Lit'], ['lamplight-carry-me', 'Lamplight Carry Me'],
  ['stalking-silence', 'Stalking Silence'], ['submerged-minor-key', 'Submerged Minor Key'], ['concrete-labyrinth', 'Concrete Labyrinth'], ['danger-just-outside', 'Danger Just Outside'], ['machine-combat', 'Machine Combat'], ['fragments-of-a-broken-loop', 'Fragments of a Broken Loop'], ['final-dungeon-loop', 'Final Dungeon Loop']];
$('gameSong').innerHTML = '<option value="">Pick one of the game\'s songs</option><optgroup label="With words">' + GAME_SONGS.slice(0, 5).map(([k, n]) => `<option value="${k}">${n}</option>`).join('') + '</optgroup><optgroup label="Instrumental">' + GAME_SONGS.slice(5).map(([k, n]) => `<option value="${k}">${n}</option>`).join('') + '</optgroup>';
$('gameSong').onchange = e => { const k = e.target.value; if (!k) return; $('songNote').textContent = 'Fetching the song…';
  fetch(`music/${k}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => loadSong(b, k + '.mp3'))
    .catch(() => { const sw = SONG_WORDS[k]; if (sw) { songName = k + '.mp3'; $('lyrText').value = sw.lines.join('\n'); useWords($('lyrText').value); }
      $('songNote').textContent = `This copy of the game doesn't carry its music files, so choose the song from your phone with the button above.${sw ? ` The words of ${sw.title} are already in; name the file ${k}.mp3 and they stay with it.` : ''}`; }); };
$('playS').onclick = () => { if (!audio) return; if (actx && actx.state === 'suspended') actx.resume(); if (audio.paused) { audio.play(); $('playS').textContent = 'Pause'; } else { audio.pause(); $('playS').textContent = 'Play'; } };

/* ---------- words: lyrics with times, each line able to call a shot ---------- */
let words = [], songName = '', tapping = -1, lineI = -2, lineOn = false;
const fmtT = t => isFinite(t) ? t.toFixed(2) : '';
function parseWords(txt) {
  const out = []; for (const raw of txt.split(/\r?\n/)) { const m = raw.match(/^\s*((?:\[\d+:\d+(?:[.:]\d+)?\])+)(.*)$/);
    if (m) { const text = m[2].trim(); for (const st of m[1].match(/\[[^\]]+\]/g)) { const [mm, ss] = st.slice(1, -1).split(':'); out.push({ t: +mm * 60 + parseFloat(ss.replace(/:(\d+)$/, '.$1')), text, shot: 'auto' }); } }
    else if (/^\s*\[[a-z]+:/i.test(raw)) continue; else if (raw.trim()) out.push({ t: NaN, text: raw.trim(), shot: 'auto' }); }
  const timed = out.filter(w => isFinite(w.t)); if (timed.length === out.length) out.sort((a, b) => a.t - b.t); return out.filter(w => w.text || isFinite(w.t));
}
const toLRC = () => words.map(w => { const t = isFinite(w.t) ? w.t : 0, m = Math.floor(t / 60), sx = (t - m * 60).toFixed(2).padStart(5, '0'); return `[${String(m).padStart(2, '0')}:${sx}]${w.text}${w.shot !== 'auto' ? '' : ''}`; }).join('\n');
function keepWords() { try { if (songName) localStorage.setItem('unquiet-stage-words:' + songName, JSON.stringify(words)); } catch (e) { } }
function renderWords() {
  const opts = k => `<option value="auto"${k === 'auto' ? ' selected' : ''}>Auto</option>` + Object.entries(SHOTS).map(([s, n]) => `<option value="${s}"${s === k ? ' selected' : ''}>${n}</option>`).join('');
  $('lyrList').innerHTML = words.map((w, i) => `<div class="wl" data-i="${i}"><button data-k="go" title="Play from here">▶</button><input data-k="t" inputmode="decimal" value="${fmtT(w.t)}" placeholder="–"><input data-k="text" value="${w.text.replace(/"/g, '&quot;')}"><select data-k="shot">${opts(w.shot)}</select></div>`).join('');
  $('lyrList').querySelectorAll('.wl').forEach(row => { const i = +row.dataset.i;
    row.querySelector('[data-k=go]').onclick = () => { if (!audio) return; audio.currentTime = Math.max(0, (isFinite(words[i].t) ? words[i].t : 0) - 1); if (audio.paused) $('playS').click(); };
    row.querySelector('[data-k=t]').onchange = e => { words[i].t = e.target.value === '' ? NaN : +e.target.value; if (words.every(w => isFinite(w.t))) words.sort((a, b) => a.t - b.t); keepWords(); renderWords(); };
    row.querySelector('[data-k=text]').onchange = e => { words[i].text = e.target.value; keepWords(); };
    row.querySelector('[data-k=shot]').onchange = e => { words[i].shot = e.target.value; keepWords(); }; });
  const n = words.filter(w => isFinite(w.t)).length; $('lyrNote').textContent = words.length ? `${words.length} lines, ${n} timed.${n < words.length ? ' Tap timing sets the rest.' : ''}` : ''; lineI = -2;
}
function useWords(txt) { words = parseWords(txt); keepWords(); renderWords(); }
$('lyrUse').onclick = () => useWords($('lyrText').value);
$('lyrLoad').onclick = () => $('lyrFile').click();
$('lyrFile').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { $('lyrText').value = t; useWords(t); }); };
$('lyrSave').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([toLRC()], { type: 'text/plain' })); a.download = (songName.replace(/\.[^.]+$/, '') || 'song') + '.lrc'; try { a.click(); } catch (e) { } $('lyrText').value = toLRC(); $('lyrNote').textContent = 'Saved. The timed words are also in the box above, to copy.'; };
for (const id of ['lyrCap', 'lyrShots']) $(id).onclick = () => $(id).classList.toggle('on');
function tapLine() { if (tapping < 0 || !audio) return; words[tapping].t = Math.max(0, audio.currentTime - .08); tapping++; if (tapping >= words.length) stopTap(); else $('tapBig').innerHTML = `TAP<br>${words[tapping].text.slice(0, 18)}`; }
function stopTap() { tapping = -1; $('tapBig').classList.remove('on'); $('lyrTap').textContent = 'Tap timing'; $('lyrTap').classList.remove('on'); keepWords(); renderWords(); }
$('lyrTap').onclick = () => { if (tapping >= 0) { stopTap(); return; } if (!audio) { $('lyrNote').textContent = 'Load the song first, then tap timing.'; return; } if (!words.length) useWords($('lyrText').value); if (!words.length) { $('lyrNote').textContent = 'Paste the words first.'; return; }
  tapping = 0; audio.currentTime = 0; if (audio.paused) $('playS').click(); $('lyrTap').textContent = 'Stop tapping'; $('lyrTap').classList.add('on'); $('tapBig').classList.add('on'); $('tapBig').innerHTML = `TAP<br>${words[0].text.slice(0, 18)}`;
  $('lyrNote').textContent = 'Tap the big button (or the space bar) as each line starts.'; };
$('tapBig').onpointerdown = e => { e.preventDefault(); tapLine(); };
// the line being sung now; a line holds about as long as its words take, or until the next one
function wordsFrame() {
  if (!words.length || !audio) { lineOn = false; return; } const t = audio.currentTime; let i = -1; for (let k = 0; k < words.length; k++) if (isFinite(words[k].t) && words[k].t <= t) i = k;
  const w = words[i], nx = words.slice(i + 1).find(x => isFinite(x.t)), hold = w ? Math.max(2.2, w.text.split(/\s+/).length * .5 + .8) : 0;
  lineOn = !!w && w.text && t < Math.min(nx ? nx.t : 1e9, w.t + hold);
  if (i !== lineI) { lineI = i; document.querySelectorAll('#lyrList .wl').forEach(r => r.classList.toggle('cur', +r.dataset.i === i));
    if (w && playing() && $('lyrShots').classList.contains('on')) { const si = slots.findIndex(s => s.a && s.sings); if (si >= 0) focus = si;
      let k = w.shot; if (k === 'auto') { const pool = ['close', 'miccam', 'front', 'low', 'side', 'miccam', 'wide'].filter(x => x !== shot); k = pool[(i * 5 + 3) % pool.length]; } setShot(k); lastCutBar = Math.floor(clock / (60 / bpm) / 4); } }
  $('cap').textContent = w ? w.text : ''; $('cap').style.opacity = lineOn && $('lyrCap').classList.contains('on') ? 1 : 0;
}

/* ---------- cards: typed out over the picture ---------- */
$('cardLetter').innerHTML = '<option value="">Just the title</option>' + PAGES.map((p, i) => `<option value="${i}">Letter: ${p.n}</option>`).join('');
let cardT = null;
function showCard() { const k = $('cardLetter').value, el = $('card'), inn = el.querySelector('.in'), title = $('cardTitle').value || (SONG_WORDS[wordsKey(songName)] || {}).title || songName.replace(/\.[^.]+$/, '') || 'UNQUIET';
  const P = k === '' ? null : PAGES[+k], full = P ? P.lines.join('\n\n') : ''; clearInterval(cardT); el.classList.add('on'); inn.innerHTML = `<h2></h2><div class="b"></div>${P ? `<div class="from">from ${P.from}</div>` : ''}`;
  const h2 = inn.querySelector('h2'), b = inn.querySelector('.b'), T = P ? P.n : title.toUpperCase(); let i = 0;
  cardT = setInterval(() => { i++; h2.textContent = T.slice(0, i); if (i > T.length) b.textContent = full.slice(0, (i - T.length) * 2); if (i > T.length + full.length / 2 + 40) { clearInterval(cardT); setTimeout(() => el.classList.remove('on'), P ? 2500 : 1200); } }, 45); }
$('cardShow').onclick = showCard; $('card').onclick = () => { clearInterval(cardT); $('card').classList.remove('on'); };

/* ---------- shots ---------- */
const SHOTS = { wide: 'Wide', front: 'Front', close: 'Close-up', low: 'Low', side: 'Side', top: 'Above', iso: 'Game view', orbit: 'Orbit', drums: 'On drums', miccam: 'Mic cam' };
let shot = 'wide', shotT = 0, focus = 0, lastCutBar = -1;
function setShot(k) { shot = k; shotT = 0; document.querySelectorAll('#shots button').forEach(b => b.classList.toggle('on', b.dataset.s === k)); }
$('shots').innerHTML = Object.entries(SHOTS).map(([k, n]) => `<button data-s="${k}">${n}</button>`).join(''); document.querySelectorAll('#shots button').forEach(b => b.onclick = () => { lastCutBar = Math.floor(clock / (60 / bpm) / 4); setShot(b.dataset.s); });
const v3 = new THREE.Vector3(), look = new THREE.Vector3(), camP = new THREE.Vector3(0, 3, 11), camL = new THREE.Vector3(0, 1.3, 0);
function headOf(s) { const a = s && s.a; if (!a) return v3.set(0, 1.6, 0); const b = a.rig.by ? a.rig.by.head : null; if (b && b.getWorldPosition) return b.getWorldPosition(v3); return v3.set(a.x, 1.55 + .32, a.z); }
function shotFrame(dt) {
  shotT += dt; const dr = +$('drift').value, t = shotT, live = slots.filter(s => s.a); let fov = 32, rigid = false;
  const fs = slots[focus] && slots[focus].a ? slots[focus] : live[0];
  if (shot === 'wide') { camP.set(Math.sin(t * .1) * 1.2 * dr, 3.1, 11.5 - t * .12 * dr); camL.set(0, 1.4, -.5); }
  else if (shot === 'front') { camP.set(Math.sin(t * .15) * .8 * dr, 1.7, 7 - t * .1 * dr); camL.set(0, 1.45, 0); fov = 30; }
  else if (shot === 'close') { const h = headOf(fs).clone(), a = fs ? fs.a : null, yw = a ? a.yaw : 0; camP.set(h.x + Math.sin(yw + .35 + Math.sin(t * .3) * .1 * dr) * 2.4, h.y - .05, h.z + Math.cos(yw + .35) * 2.4); camL.copy(h).y -= .12; fov = 24; }
  else if (shot === 'low') { camP.set(1.6 + Math.sin(t * .2) * .5 * dr, .55, 5.2); camL.set(0, 1.9, 0); fov = 44; }
  else if (shot === 'side') { camP.set(8.5, 2.1 + Math.sin(t * .2) * .3 * dr, 1.5 - t * .15 * dr); camL.set(0, 1.3, -.2); }
  else if (shot === 'top') { camP.set(0, 10.5, 3.5); camL.set(0, 0, -.2); fov = 38; }
  else if (shot === 'iso') { camP.set(14, 15.5, 14); camL.set(0, .9, -.3); fov = 14; }
  else if (shot === 'orbit') { const an = t * .18 + .4; camP.set(Math.sin(an) * 8.5, 2.4, Math.cos(an) * 8.5); camL.set(0, 1.3, -.4); }
  else if (shot === 'miccam') { // an action cam clamped to the mic, a hand's length from the singer's mouth, looking straight back at them: it rides every move of the head, and the hand shakes it
    const sg = (fs && fs.sings ? fs : live.find(s => s.sings)) || fs; if (sg) { const a = sg.a; a.group.updateMatrixWorld(true);
      const hb = a.rig.by.head, hd = hb.getWorldPosition(new THREE.Vector3()), fw = hb.getWorldDirection(new THREE.Vector3()), sd = new THREE.Vector3(1, 0, 0).transformDirection(hb.matrixWorld);
      fw.y = fw.y * .5; fw.normalize(); const hand = a.rig.by.handR.getWorldPosition(new THREE.Vector3()), hv = sg.mcHand ? hand.clone().sub(sg.mcHand).multiplyScalar(.35) : new THREE.Vector3(); sg.mcHand = hand;
      sg.mcShake = (sg.mcShake || new THREE.Vector3()).multiplyScalar(Math.pow(.02, dt)).add(hv.clampLength(0, .04));
      const hu = new THREE.Vector3(0, 1, 0).transformDirection(hb.matrixWorld); hd.addScaledVector(hu, .085); // the face, not the neck pivot
      const want = hd.clone().addScaledVector(fw, .4).addScaledVector(sd, .07).addScaledVector(hu, -.05).add(sg.mcShake);
      if (shotT < .05 || !sg.mcP) sg.mcP = want.clone(); else sg.mcP.lerp(want, Math.min(1, dt * 16));
      cam.position.copy(sg.mcP); look.copy(hd).addScaledVector(sd, -.03).addScaledVector(hu, -.03); cam.up.set(Math.sin(clock * 1.3) * .08 + sg.mcShake.x * 2, 1, 0).normalize(); cam.lookAt(look); cam.up.set(0, 1, 0); fov = 88; rigid = true; } }
  else if (shot === 'drums') { const d = live.find(s => s.role === 'drums') || fs, h = headOf(d).clone(); camP.set(h.x + 1.3, h.y + 1.25, h.z + 2.1); camL.set(h.x, h.y - .5, h.z + .25); fov = 34; }
  if (cam.aspect < 1.5 && !rigid) { const wide = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * 1.5 / cam.aspect) * 180 / Math.PI; fov = Math.min(70, fov + (wide - fov) * .8); } // tall screens and vertical video see the same width of stage
  // keep the band clear of the panel: on a phone it sits at the bottom, on a wider screen down the left
  const W = innerWidth, H = innerHeight, ox = -Math.round(cover.l / 2), oy = Math.round(cover.b / 2);
  if (ox !== cam.__ox || oy !== cam.__oy) { cam.__ox = ox; cam.__oy = oy; if (ox || oy) cam.setViewOffset(W, H, ox, oy, W, H); else cam.clearViewOffset(); }
  const near = rigid ? .02 : .1; if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); }
  if (!rigid) { const k = shotT < .05 ? 1 : Math.min(1, dt * 6); cam.position.lerp(camP, k); look.lerp(camL, k); cam.lookAt(look); } if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  G.uView && G.uView.value.copy(cam.position).sub(look).normalize();
}

/* ---------- lights ---------- */
const LOOKS = { static: ['Static', 0x3fd6c8, 0xa24cff], ember: ['Ember', 0xff8a3a, 0xc23a2a], white: ['White', 0xf0ece0, 0x8aa0c0], hush: ['Hush', 0xd8d4e8, 0x5a5480], kiln: ['Kiln', 0xff5a2a, 0x3fd6c8], night: ['Night', 0x3a5aff, 0x1a1a3a], deep: ['Deep', 0x3d6fc4, 0x22355e] };
let lookK = 'static', lift = 0;
$('looks').innerHTML = Object.entries(LOOKS).map(([k, L]) => `<button data-l="${k}">${L[0]}</button>`).join('');
const setLook = k => { lookK = k; document.querySelectorAll('#looks button').forEach(b => b.classList.toggle('on', b.dataset.l === k)); };
document.querySelectorAll('#looks button').forEach(b => b.onclick = () => setLook(b.dataset.l)); setLook('static');
document.querySelectorAll('#sets button').forEach(b => b.onclick = () => setSetting(b.dataset.k));
for (const id of ['pulse', 'beams', 'haze', 'dust', 'smear', 'static']) $(id).onclick = () => $(id).classList.toggle('on');
const cA = new THREE.Color(), cB = new THREE.Color(), cT = new THREE.Color();
function lightFrame(dt) {
  const L = LOOKS[lookK]; cA.setHex(L[1]); cB.setHex(L[2]); const pu = $('pulse').classList.contains('on') ? pulse : 0, bl = 60 / bpm, ph = clock / bl;
  G.uSunCol.value.setRGB(.16, .16, .19); G.uSky.value.setRGB(.035, .035, .05); G.uGnd.value.setRGB(.02, .02, .025);
  const dk = setting === 'dark'; G.uFogK.value = dk ? 1 : 0; G.uHalf.value = dk ? 3.5 : 6; G.uFog.value.setRGB(.012, .03, .06); if (dk) { G.uSunCol.value.setRGB(.07, .1, .17); G.uSky.value.setRGB(.02, .04, .08); }
  if (dk) eyes.material.opacity = .8 + pu * .2;
  if (setting === 'roof') { city.userData.update(clock); G.uSunCol.value.setRGB(.1, .12, .18); G.uSky.value.setRGB(.03, .04, .07); }
  STATIC.visible = $('static').classList.contains('on'); if (STATIC.visible) { const want = song ? (barLevel(Math.floor(clock / bl / 4)) === 2 ? 1 : 0) : (Math.floor(ph / 16) % 2); lift += (want - lift) * Math.min(1, dt * 3); STATIC.userData.update(clock, lift); }
  dust.visible = $('dust').classList.contains('on'); if (dust.visible) { const P = dust.geometry.attributes.position, A = P.array; for (let i = 0; i < A.length; i += 3) { A[i + 1] -= dt * (.05 + (i % 7) * .01); A[i] += Math.sin(clock * .3 + i) * dt * .03; if (A[i + 1] < 0) A[i + 1] = 6; } P.needsUpdate = true; dust.material.opacity = .35 + pu * .25; }
  const smear = $('smear').classList.contains('on');
  for (const s of slots) if (s.a) { const on = smear && s.sings; s.a.echoAmt = on ? .55 + pu * .45 : 0; s.a.spread = on ? .25 + pu * .25 : 0; if (on && downbeat > .95) s.a.afterimage(.45); }
  // eight lamps: a coloured back light over each performer, a key light from the front, and two side washes
  const live = slots.filter(s => s.a); let n = 0; const P = G.uLP.value, C = G.uLC.value;
  const put = (x, y, z, r, col, k) => { if (n >= 8) return; P[n].set(x, y, z, r); C[n].set(col.r * k, col.g * k, col.b * k); n++; };
  live.forEach((s, i) => put(s.x, 3.6, s.z - 1.6, 6, i % 2 ? cB : cA, 2.6 + pu * 2.2 + downbeat * 1.5));
  put(0, 3.4, 6.5, 12, cT.setRGB(.95, .9, .82), 1.25);
  if (STATIC.visible) { cT.setRGB(.25, .9, .82); put(-7.3, 2.4, -1, 7, cT, 1.5 + lift); put(7.3, 2.4, -1, 7, cT, 1.5 + lift); }
  else { put(-6, 2.5, 1, 9, cB, 1.2 + pu * .8); put(6, 2.5, 1, 9, cA, 1.2 + pu * .8); }
  const torch = live.find(s => s.who === 'Ode' && s.prop === 'torch'); if (torch) { const tip = torch.a.mesh.tip; if (tip && tip.getWorldPosition) tip.getWorldPosition(v3); else v3.set(torch.a.x, 1.6, torch.a.z); put(v3.x, v3.y, v3.z, 3.2, cT.setRGB(.3, 1, .9), 1.6 + Math.sin(clock * 23) * .15); }
  for (const s of live) if (s.prop === 'redmic' && s.a.handMic) { s.a.handMic.getWorldPosition(v3); put(v3.x, v3.y + .1, v3.z, .9, cT.setRGB(.25, .85, .78), .9 + pu * .6); } // the lamp mic lights the face from below
  for (; n < 8; n++) P[n].w = 0;
  const on = $('beams').classList.contains('on');
  for (const b of beams) { b.g.visible = b.pool.visible = on; if (!on) continue; const sw = Math.sin(ph * Math.PI / 2 + b.i * .9) * .38, sw2 = Math.cos(ph * Math.PI / 4 + b.i) * .22;
    b.g.rotation.set(.25 + sw2, 0, sw); b.m.material.color.copy(b.i % 2 ? cB : cA); b.m.material.opacity = .05 + pu * .06 + downbeat * .04;
    v3.set(0, -7, 0).applyEuler(b.g.rotation).add(b.g.position); b.pool.position.set(v3.x, .35, v3.z); b.pool.material.color.copy(b.m.material.color); b.pool.material.opacity = .1 + pu * .12; }
  const hz = $('haze').classList.contains('on'); hazes.forEach((m, i) => { m.visible = hz; m.material.color.copy(i % 2 ? cB : cA); m.material.opacity = .045 + pu * .02; m.position.x = Math.sin(clock * .07 + i * 2) * 1.5; });
  const beatI = Math.floor(ph); bulbs.forEach((b, i) => { b.material.opacity = ((i + beatI) % 4 === 0 ? .95 : .25) * (.6 + pu * .4); });
  mark.children.forEach(m => m.material.color.copy(cA)); mark.children.forEach(m => m.material.opacity = .55 + pu * .35 + downbeat * .1);
}

/* ---------- the clock, and keeping everyone on it ---------- */
function tick(dt) {
  if (playing()) clock = audio.currentTime - (+$('off').value || 0); else { internalT += dt; clock = internalT; }
  wordsFrame(); const bl = 60 / bpm, beat = Math.floor(clock / bl);
  if (beat !== lastBeat) { lastBeat = beat; pulse = 1; const one = ((beat % 4) + 4) % 4 === 0; downbeat = one ? 1 : 0; $('dot').className = one ? 'one' : 'hit'; setTimeout(() => $('dot').className = '', 90);
    const bar = Math.floor(beat / 4), every = +$('cut').value;
    if (one) for (const s of slots) if (s.a && s.move === 'auto') { const m = autoMove(s, bar); if (m !== s.cur && (bar % 2 === 0 || s.role === 'drums' || m === 'build' || s.cur === 'build' || s.cur === 'drumFill')) startMove(s, .3); } if (one && every && bar - lastCutBar >= every && bar >= 0 && !(lineOn && $('lyrShots').classList.contains('on'))) { lastCutBar = bar; const ks = Object.keys(SHOTS).filter(k => k !== shot && k !== 'orbit' && (k !== 'drums' || slots.some(s => s.a && s.role === 'drums'))); const live = slots.map((s, i) => s.a ? i : -1).filter(i => i >= 0); focus = live[Math.floor(Math.random() * live.length)] ?? 0; setShot(ks[Math.floor(Math.random() * ks.length)]); } }
  pulse = Math.max(0, pulse - dt * 5); downbeat = Math.max(0, downbeat - dt * 3);
  $('beatN').textContent = `${Math.floor(Math.max(0, beat) / 4) + 1}.${((Math.max(0, beat) % 4) + 1)}`;
  G.uTime.value = clock;
  for (const s of slots) { const a = s.a; if (!a) continue; a.vx = a.vz = 0;
    for (const sl of a.slots) if (sl.c.loop && !sl.out) { const len = sl.c.dur / sl.sp; sl.t = (((clock % len) + len) % len) * sl.sp - dt * sl.sp; } // locked to the clock, not to the frame rate
    a.update(dt, clock); a.yaw = s.yaw;
    // singing: the jaw follows the voice in the song, for whoever is singing
    let mo = 0; if (s.sings && song && playing()) { const i = Math.floor(audio.currentTime * FPS); mo = (song.mouth[i] || 0) * (words.some(w => isFinite(w.t)) ? (lineOn ? 1 : .12) : 1); }
    else if (s.sings && !song && (s.cur === 'sing' || s.cur === 'belt')) mo = Math.max(0, Math.sin(clock * Math.PI * 2 * bpm / 120)) * .5; // no song: mouth the beat
    s.mo = (s.mo || 0) + (mo - (s.mo || 0)) * Math.min(1, dt * (mo > (s.mo || 0) ? 28 : 12)); a.rig.by.jaw.rotation.x += s.mo * .34 * (+$('mouthAmt').value);
    if (s.mo > .05) a.rig.by.head.rotation.x -= s.mo * .05; micGrip(s, dt); }
  lightFrame(dt); shotFrame(dt); uiFrame();
}
/* ---------- the panel and the transport ---------- */
// how much of the screen the controls cover (left on a wide screen, bottom on a phone): the camera keeps the band in what's left
const cover = { l: 0, b: 0 };
function measure() {
  const tp = $('tp'), ui = $('ui'), clean = document.body.classList.contains('clean'), th = clean ? 0 : tp.offsetHeight;
  document.documentElement.style.setProperty('--tp', th + 'px');
  if (clean) { cover.l = cover.b = 0; return; }
  const r = ui.getBoundingClientRect(), phone = innerWidth <= 700;
  cover.l = phone ? 0 : r.right; cover.b = phone ? innerHeight - r.top : th;
}
new ResizeObserver(measure).observe($('tp')); new ResizeObserver(measure).observe($('ui')); addEventListener('resize', measure);
new MutationObserver(measure).observe(document.body, { attributes: true, attributeFilter: ['class'] });
function tab(k) { document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === k)); document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.dataset.p === k)); $('panes').scrollTop = 0; }
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => {
  const phone = innerWidth <= 700, was = b.classList.contains('on');
  if (phone && was) { document.body.classList.toggle('folded'); return; } tab(b.dataset.t); document.body.classList.remove('folded'); });
$('fold').onclick = () => document.body.classList.toggle('folded');
const prog = $('prog'); let seeking = false;
const seekTo = e => { if (!audio || !isFinite(audio.duration)) return; const r = prog.getBoundingClientRect(); audio.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * audio.duration; };
prog.onpointerdown = e => { seeking = true; prog.setPointerCapture(e.pointerId); seekTo(e); }; prog.onpointermove = e => { if (seeking) seekTo(e); }; prog.onpointerup = prog.onpointercancel = () => { seeking = false; };
let uiPlay = null, uiW = -1;
function uiFrame() {
  const on = !!audio && !audio.paused; if (on !== uiPlay) { uiPlay = on; $('playS').classList.toggle('pz', on); $('playS').setAttribute('aria-label', on ? 'Pause' : 'Play'); }
  const w = audio && isFinite(audio.duration) && audio.duration ? audio.currentTime / audio.duration : 0; if (Math.abs(w - uiW) > .001) { uiW = w; prog.firstChild.style.width = (w * 100).toFixed(2) + '%'; }
}
measure();
let t0 = performance.now();
// the mic cam's lens: a wide action-cam bend, the edges bowed and a little split, darker at the rim
const rt = new THREE.WebGLRenderTarget(4, 4, { samples: COARSE ? 0 : 4 }), fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsScene = new THREE.Scene();
const fish = new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture }, asp: { value: 1 }, k: { value: .55 }, mode: { value: 0 }, tm: { value: 0 }, res: { value: new THREE.Vector2(1, 1) } }, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `uniform sampler2D t; uniform float asp, k, mode, tm; uniform vec2 res; varying vec2 v; float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec2 bend(vec2 p, float s){ vec2 q = p; q.x *= asp; float r2 = dot(q, q), m2 = asp * asp + 1.; q *= (1. + k * s * r2) / (1. + k * s * m2); q.x /= asp; return q * .5 + .5; }
    void main(){ vec2 p = v * 2. - 1.; vec3 c = vec3(texture2D(t, bend(p, 1.04)).r, texture2D(t, bend(p, 1.)).g, texture2D(t, bend(p, .96)).b);
      vec2 q = p; q.x *= asp; float r = length(q) / length(vec2(asp, 1.)); c *= 1. - smoothstep(.55, 1.05, r) * (k > 0. ? .75 : .3);
      float l = dot(c, vec3(.3, .55, .15)), gr = hs(floor(v * res) + fract(tm * 7.13)) - .5;
      if (mode > .5 && mode < 1.5) { c = mix(vec3(l), c, .72) * vec3(1.07, 1., .9) + vec3(.012, .008, 0.); c += gr * .05; } // film: warm, a little drained, grain
      else if (mode > 1.5) { vec2 cell = gl_FragCoord.xy / 3.5; float d = length(fract(cell) - .5); float ink = step(d * 1.25, (1. - smoothstep(.0, .45, l)) * .8); // a letter: paper and halftone ink, like something typed and photocopied
        ink = max(ink, step(.92, hs(vec2(floor(v.x * res.x * .5), floor(tm * 3.))) ) * step(.5, hs(vec2(v.y * 40., tm))) * .4);
        c = mix(vec3(.9, .87, .8), vec3(.07, .065, .06), ink) + gr * .09; c *= 1. - smoothstep(.6, 1.1, r) * .35; }
      gl_FragColor = vec4(c, 1.); }` });
fsScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fish));
function render() {
  const mode = +$('filter').value; if (shot !== 'miccam' && !mode) { renderer.render(scene, cam); return; }
  const w = renderer.domElement.width, h = renderer.domElement.height; if (rt.width !== w || rt.height !== h) rt.setSize(w, h); fish.uniforms.asp.value = w / h;
  fish.uniforms.k.value = shot === 'miccam' ? .55 : 0; fish.uniforms.mode.value = mode; fish.uniforms.tm.value = clock; fish.uniforms.res.value.set(w, h);
  renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(fsScene, fsCam);
}
let slowT = 0, fastT = 0;
function frame(now) { const raw = (now - t0) / 1000, dt = Math.min(.05, raw); t0 = now;
  // if frames run long, drop the resolution a step (and win some back when there is room)
  if (raw > 1 / 40 && raw < .5) slowT += raw; else slowT = Math.max(0, slowT - raw * .5);
  if (raw < 1 / 55) fastT += raw; else fastT = 0;
  if (slowT > 1.2 && PR > .6) { PR = Math.max(.6, PR - .2); slowT = 0; fastT = 0; resize(); }
  else if (fastT > 6 && PR < Math.min(devicePixelRatio || 1, COARSE ? 1.5 : 2)) { PR = Math.min(PR + .1, devicePixelRatio || 1); fastT = 0; resize(); }
  tick(dt); render(); }

/* ---------- frame and record ---------- */
$('clean').onclick = () => document.body.classList.add('clean'); $('show').onclick = () => document.body.classList.remove('clean');
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; const k = e.key.toLowerCase();
  if (k === 'h') document.body.classList.toggle('clean'); if (k === ' ') { if (tapping >= 0) tapLine(); else $('tap').click(); e.preventDefault(); } const i = Object.keys(SHOTS).indexOf(shot); if (k >= '1' && k <= '9') { const ks = Object.keys(SHOTS); if (ks[+k - 1]) setShot(ks[+k - 1]); } });
let rec = null, chunks = [];
const toast = () => { const n = $('recNote'); n.style.display = 'block'; clearTimeout(n.tm); n.tm = setTimeout(() => n.style.display = 'none', 12000); }; $('recNote').onclick = e => { if (e.target.tagName !== 'A') e.currentTarget.style.display = 'none'; };
$('rec').onclick = () => {
  if (rec) { rec.stop(); return; }
  try {
    const vs = cv.captureStream(30), tr = [...vs.getVideoTracks(), ...(dest && playing() ? dest.stream.getAudioTracks() : [])];
    const type = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    rec = new MediaRecorder(new MediaStream(tr), type ? { mimeType: type, videoBitsPerSecond: 8e6 } : undefined); chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onstop = () => { const blob = new Blob(chunks, { type: rec.mimeType || 'video/webm' }), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = `unquiet-stage-${Date.now()}.${(rec.mimeType || '').includes('mp4') ? 'mp4' : 'webm'}`;
      $('recNote').innerHTML = `Recorded ${(blob.size / 1e6).toFixed(1)} MB. <a href="${url}" download="${a.download}" style="color:#3fd6c8">Save the video</a>`; try { a.click(); } catch (err) { } rec = null; $('rec').textContent = '● Rec'; $('rec').classList.remove('on'); toast(); };
    rec.start(500); $('rec').textContent = '■ Stop'; $('rec').classList.add('on');
  } catch (err) { $('recNote').textContent = 'Recording is not available here: ' + err.message + '. Use screen recording instead.'; rec = null; toast(); }
};

/* ---------- start ---------- */
(async () => {
  const want = [...new Set(slots.filter(s => s.role !== 'off').map(s => s.who))];
  for (let i = 0; i < want.length; i++) { await built(want[i]); $('bar').firstChild.style.width = (i + 1) / want.length * 100 + '%'; }
  for (let i = 0; i < slots.length; i++) if (slots[i].role !== 'off') await setWho(i, slots[i].who);
  renderSlots(); setShot('wide'); $('load').remove(); ready = true;
  window.__stage = { CL: CLIPS, slots, setWho, setRole, setShot, setLook, tick: dt => { tick(dt); render(); }, setSetting, showCard, get song() { return song; }, analyse, set bpm(v) { bpm = v; for (const s of slots) if (s.a) s.a.setTempo(v); }, get clock() { return clock; }, setMove: (i, m) => { slots[i].move = m; startMove(slots[i], .01); renderSlots(); }, stopRAF: () => { stop = true; }, ready: true };
  requestAnimationFrame(function loop(n) { if (stop) return; frame(n); requestAnimationFrame(loop); });
})().catch(e => { $('msg').textContent = 'Could not set up the stage: ' + e.message; console.error(e); });
let stop = false;
