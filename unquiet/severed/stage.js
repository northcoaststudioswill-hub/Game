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
import { drumKit, Drummer, GROOVES, GROOVE_KEYS } from './stage-drums.js';
import { FACES, FACE_KEYS, addMouth, faceFrame, readLine } from './stage-face.js';
import { visionScene, VISION_KEYS } from './visions.js';

const $ = id => document.getElementById(id), cv = $('c');
const PEOPLE = [['Ode', CAST[0]], ['Calder', CAST[1]], ['Pell', CAST[5]], ['Sable', CAST[6]], ['Citizen', CAST[4]], ['Orsolo', CAST[3]], ['Hollis', HOLLIS],
  ['Vell', VELL], ['Mereth', MERETH], ['Corra', CORRA], ['Aurel', AUREL], ['Ismay', ISMAY], ['A Stilled', STILLED]];
const WEAP = { torch: 'rattle', antlers: 'horns', bell: 'bass', pike: 'mic', hooks: 'cym' };
const PROPS = s => s.who === 'Ode' ? [['mic', 'Mic'], ['redmic', 'Lamp mic'], ['torch', 'The Torch'], ['antlers', "Kesh's antlers"], ['pike', 'The Wick Pike'], ['bell', 'The Bellbreaker'], ['hooks', 'The Wire Hooks'], ['none', 'Nothing']] : [['own', 'Their own'], ['mic', 'Mic'], ['redmic', 'Lamp mic'], ['none', 'Nothing']];
const ROLES = { lead: 'Out front', groove: 'Beside', drums: 'Drums', keys: 'Keys', off: 'Off stage' };
const movesFor = role => role === 'off' ? ['auto'] : ['auto'].concat(movesFor0(role));
const movesFor0 = role => role === 'drums' ? GROOVE_KEYS
  : role === 'keys' ? PERFORM.filter(k => CLIPS[k].role === 'keys' || CLIPS[k].role === 'groove')
    : PERFORM.filter(k => CLIPS[k].role === 'groove' || CLIPS[k].role === 'lead').concat(POSES.filter(k => CLIPS[k].role === 'pose'));
const NAMES = { auto: 'Follow the song', nod: 'Nod', bounce: 'Bounce', sway: 'Sway', stomp: 'Stomp', march: 'March', headbang: 'Headbang', fistPump: 'Fist pump', armsUp: 'Arms up', clapUp: 'Clap overhead', wave: 'Wave',
  jump: 'Jump', spin: 'Spin', scream: 'Lean back', torchHigh: 'Torch high', torchMarch: 'Torch march', freefall: 'Freefall', sing: 'Sing', belt: 'Belt it out', build: 'Build and drop', keys: 'Play keys', drums: 'Play drums', drumFill: 'Drum fill', seated: 'Sit (still)',
  pPoint: 'Pose: point', pKneel: 'Pose: kneel', pWide: 'Pose: arms wide', pHunch: 'Pose: hunched', pFist: 'Pose: fist up', pSit: 'Pose: sit', pBack: 'Pose: over the shoulder', pSky: 'Pose: look up', pWard: 'Pose: ward off', pAntlers: 'Pose: antlers low', pLetter: 'Pose: reading a letter', runInPlace: 'Run in place', dance: 'Dance', kneelSing: 'Kneel and sing', windmill: 'Windmill arms', crowd: 'Mic to the crowd', twitch: 'Twitch', hop: 'Hop', bow: 'Bow' };
for (const k of GROOVE_KEYS) NAMES[k] = 'Drums: ' + GROOVES[k].n;
// the live pad: what a performer can be told to do, with short names for the buttons
const ACTS_LIVE = ['auto', 'sing', 'belt', 'jump', 'hop', 'runInPlace', 'dance', 'kneelSing', 'windmill', 'crowd', 'spin', 'scream', 'headbang', 'fistPump', 'armsUp', 'twitch', 'stomp', 'sway', 'pKneel', 'bow'];
const ACT_N = { auto: 'Auto', sing: 'Sing', belt: 'Belt', jump: 'Jump', hop: 'Hop', runInPlace: 'Run', dance: 'Dance', kneelSing: 'Kneel & sing', windmill: 'Windmill', crowd: 'Mic out', spin: 'Spin', scream: 'Lean back', headbang: 'Headbang', fistPump: 'Fist pump', armsUp: 'Arms up', twitch: 'Twitch', stomp: 'Stomp', sway: 'Sway', pKneel: 'Kneel', bow: 'Bow' };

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
function keyStand() {
  const g = new THREE.Group(); scene.add(g);
  for (const s of [-1, 1]) for (const r of [.5, -.5]) mk(new THREE.BoxGeometry(.04, 1.05, .04), PROP.chrome, s * .45, .45, .55, g).rotation.z = s * r;
  mk(new THREE.BoxGeometry(1.62, .08, .34), PROP.dark, 0, .9, .58, g); mk(new THREE.BoxGeometry(1.52, .03, .16), PROP.key, 0, .955, .5, g);
  for (let i = 0; i < 21; i++) if (i % 7 !== 2 && i % 7 !== 6) mk(new THREE.BoxGeometry(.035, .025, .09), PROP.dark, -.76 + i * .0724 + .036, .975, .47, g);
  return g;
}
// a handheld mic, closed in the right fist (the hand swaps to a fist sculpt while it holds one), so any of the cast can take the song
const handMesh = (a, side = 'R') => a.rig.by['hand' + side].children.find(o => o.isMesh && (o.geometry === a.built.geo.hand || o.geometry === FISTG));
let FISTG = null;
function handMic(a, red) {
  if (a.handMic && a.handMic.red === red) return a.handMic; if (a.handMic) a.handMic.parent.remove(a.handMic);
  const hm = handMesh(a), g = new THREE.Group(); g.position.set(-.022, -.09, 0); g.rotation.x = Math.PI / 2; (hm || a.rig.by.handR).add(g); // +y of the group runs out of the fist on the thumb side
  mk(new THREE.CylinderGeometry(.021, .015, .2, 10), red ? 0x2fb8ac : PROP.dark, 0, .03, 0, g); g.red = red;
  if (red) { const ring = add(new THREE.TorusGeometry(.024, .005, 6, 16), glow(0x3fd6c8, .95), 0, .115, 0, g); ring.rotation.x = Math.PI / 2; } // a band of the lamp's light under the grille
  mk(new THREE.CylinderGeometry(.03, .022, .03, 12), PROP.chrome, 0, .14, 0, g);
  const h = mk(new THREE.SphereGeometry(.04, 12, 10), PROP.chrome, 0, .18, 0, g); h.scale.y = 1.1; g.traverse(o => o.frustumCulled = false); a.handMic = g; return g;
}
function fist(a, on, side = 'R') { const hm = handMesh(a, side); if (!hm) return; if (on && !FISTG) FISTG = fistGeo(); hm.geometry = on ? FISTG : a.built.geo.hand; }
// a drumstick closed in either fist, coming out of the thumb side; `len` is grip to tip
function mkStick(a, side) {
  const hm = handMesh(a, side); if (!hm) return null; fist(a, true, side); if (a['stick' + side]) { a['stick' + side].visible = true; return a['stick' + side]; }
  const g = new THREE.Group(); g.position.set(-.022, -.09, 0); g.rotation.x = Math.PI / 2; hm.add(g);
  mk(new THREE.CylinderGeometry(.0085, .0115, .44, 8), 0xc9a878, 0, .14, 0, g); mk(new THREE.SphereGeometry(.011, 8, 6), 0xd8bc90, 0, .36, 0, g);
  g.userData.len = .36; g.traverse(o => o.frustumCulled = false); a['stick' + side] = g; return g;
}
function dropSticks(a) { if (!a) return; for (const sd of ['L', 'R']) if (a['stick' + sd]) { a['stick' + sd].visible = false; if (!(sd === 'R' && a.handMic && a.handMic.visible)) fist(a, false, sd); } }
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
const MIC_MOVES = new Set(['sing', 'belt', 'kneelSing']), MIC_HOLD = new Set(['sing', 'belt', 'kneelSing', 'nod', 'sway', 'bounce', 'stomp', 'march', 'headbang', 'build', 'scream', 'clapUp', 'pHunch', 'pSky']); // where a mic near the face goes to the mouth by itself
function micGrip(s, dt, force = null) {
  const a = s.a, mic = a.handMic; if (!mic || !mic.visible) return; const B = a.rig.by; a.group.updateMatrixWorld(true);
  // between lines the mic comes down off the face, held loose at the chest
  const dn = force === 0 && MIC_MOVES.has(s.cur) ? 1 : 0; s.dnW = (s.dnW || 0) + (dn - (s.dnW || 0)) * Math.min(1, dt * 6);
  if (s.dnW > .01) { const P = B.chest.localToWorld(new THREE.Vector3(-.1, -.2, .26)); reach(B, wpos(B.handR, new THREE.Vector3()).lerp(P, s.dnW)); }
  const hmw = B.head.matrixWorld, up = new THREE.Vector3().setFromMatrixColumn(hmw, 1).normalize(), fw = new THREE.Vector3().setFromMatrixColumn(hmw, 2).normalize();
  const lips = new THREE.Vector3(0, .012, .1).applyMatrix4(hmw), near = wpos(B.handR, new THREE.Vector3()).distanceTo(lips);
  const goal = force === 1 ? 1 : force === 0 || !MIC_HOLD.has(s.cur) ? 0 : near < .5 ? 1 : near > .75 ? 0 : 1 - (near - .5) / .25; s.micW = (s.micW || 0) + (goal - (s.micW || 0)) * Math.min(1, dt * 8); const w = s.micW; if (w < .01) return;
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
async function built(who) { if (!BUILT[who]) BUILT[who] = await buildCharacter({ ...PEOPLE.find(p => p[0] === who)[1], seam: 1, fineHands: 1 }, m => { const el = $('msg'); if (el) el.textContent = `${who}: ${m}`; }); return BUILT[who]; }
function dropActor(s) { const a = s.a; if (!a) return; scene.remove(a.group); a.echo.forEach(e => scene.remove(e.g)); if (a.trail && a.trail.m) scene.remove(a.trail.m); s.a = null; }
function dropProps(s) { for (const k of ['kit', 'keys', 'mic']) if (s[k]) { scene.remove(s[k]); s[k] = null; } if (s.drummer) { dropSticks(s.a); s.drummer = null; } }
function place() { // where everybody stands follows from who is doing what
  const leads = slots.filter(s => s.role === 'lead' && s.a), grooves = slots.filter(s => s.role === 'groove' && s.a);
  leads.forEach((s, i) => { s.x = (i - (leads.length - 1) / 2) * 2.2; s.z = 1.2; s.yaw = 0; });
  grooves.forEach((s, i) => { s.x = (i % 2 ? 1 : -1) * (2.7 + Math.floor(i / 2) * 1.4); s.z = .7; s.yaw = (i % 2 ? -1 : 1) * .25; });
  let dn = 0, kn = 0; for (const s of slots) if (s.a && s.role === 'drums') { s.x = -2.6 + dn++ * 5.2; s.z = -1.9; s.yaw = .3 * (s.x < 0 ? 1 : -1); } else if (s.a && s.role === 'keys') { s.x = 2.8 - kn++ * 5.6; s.z = -1.5; s.yaw = -.3 * (s.x > 0 ? 1 : -1); }
  for (const s of slots) { if (!s.a) continue; const a = s.a; a.x = s.x; a.z = s.z; a.yaw = s.yaw; a.sink = -.32; // standing on the riser
    dropProps(s);
    if (s.role === 'drums') { s.kit = drumKit(mk, glow, PROP, add); scene.add(s.kit); s.kit.position.set(s.x, .32, s.z); s.kit.rotation.y = s.yaw;
      s.drummer = new Drummer(a, s.kit, mkStick); s.drummer.choose = bar => chooseGroove(s, bar); } else { s.drummer = null; dropSticks(a); }
    if (s.role === 'keys') { s.keys = keyStand(); s.keys.position.set(s.x, .32, s.z); s.keys.rotation.y = s.yaw; }
    if (s.role === 'lead' && s.mic) { s.mic = micStand(); s.mic.position.set(s.x, 0, s.z); s.mic.rotation.y = s.yaw; } }
}
function startMove(s, fade = .25) {
  const a = s.a; if (!a) return;
  if (s.role === 'drums') { if (s.drummer) s.drummer.forget(Math.floor(clock / (60 / bpm) / 4)); if (s.cur !== 'seated') { a.stopMoves(fade); a.play('seated', { fade: .3 }); s.cur = 'seated'; } return; }
  const bar = Math.floor(clock / (60 / bpm) / 4), m = s.once && bar < s.once.until ? s.once.m : s.move === 'auto' ? autoMove(s, bar) : s.move; s.cur = m;
  a.stopMoves(fade); const c = CLIPS[m]; if (!c) return;
  if (c.loop) a.perform(m, bpm, clock, fade); else a.play(m, { fade: .3 });
}
// "Follow the song": what each performer does comes from how loud the song is around this bar
const AUTO = {
  lead: [['sing', 'sway', 'sing', 'nod'], ['sing', 'belt', 'sing', 'bounce'], ['belt', 'fistPump', 'jump', 'sing', 'armsUp', 'headbang']],
  groove: [['nod', 'sway'], ['bounce', 'stomp', 'clapUp', 'march'], ['headbang', 'jump', 'armsUp', 'fistPump']],
  drums: [['drums'], ['drums'], ['drums']], keys: [['keys'], ['keys'], ['keys']] };
// the drummer's groove for a bar: what you set (with a fill or a crash you asked for), or what the song's loudness and words call for
const drumAsk = {}; // bar -> 'fill' | 'crash' | groove, from the live buttons
function chooseGroove(s, bar) {
  const prev = s.drummer && s.drummer.plan[bar - 1], wasFill = prev && (prev.g === 'fill' || prev.g === 'build'), ask = drumAsk[bar];
  if (ask === 'fill' || ask === 'build' || ask === 'stop') return { g: ask, crash: wasFill };
  const crash = wasFill || ask === 'crash';
  if (s.move !== 'auto') return { g: s.move, crash: crash && s.move !== 'stop' };
  if (bar < 0) return { g: 'stop', crash: false };
  const L = barLevel(bar), nx = barLevel(bar + 1), n2 = barLevel(bar + 2), line = lineAt(bar), tribal = /\b(drum|beat|heart|pound|march)\w*/i.test(line || '');
  if (!song) { const ph = bar % 16; return { g: ph === 15 || ph === 7 ? 'fill' : ph < 8 ? 'beat' : (Math.floor(bar / 16) % 2 ? 'toms' : 'ride'), crash: crash || ph === 0 || ph === 8 }; }
  if (L < 2 && n2 === 2 && nx < 2) return { g: 'build', crash };
  if (nx > L || (bar % 8 === 7 && L > 0)) return { g: 'fill', crash };
  const up = prev && L > barLevel(bar - 1);
  const g = L === 0 ? (bar % 16 < 8 ? 'half' : 'ride') : L === 1 ? (tribal ? 'toms' : 'beat') : (tribal || Math.floor(bar / 8) % 2 ? 'toms' : 'drive');
  return { g, crash: crash || up };
}
// the words being sung during a bar, if they're timed
function lineAt(bar) { if (!words.length) return ''; const t = bar * 4 * 60 / bpm + (+$('off').value || 0); let w = null; for (const x of words) if (isFinite(x.t) && x.t <= t + 1) w = x; return w ? w.text : ''; }
function barLevel(bar) { if (!song || !song.bars.length) return 1; const e = song.bars[Math.max(0, Math.min(song.bars.length - 1, bar))]; return e < .3 ? 0 : e < .7 ? 1 : 2; }
function autoMove(s, bar) {
  if (s.role === 'drums') return 'seated';
  if (s.once && bar < s.once.until) return s.once.m;
  const L = barLevel(bar), nx = barLevel(bar + 1), pool = (AUTO[s.role] || AUTO.groove)[L];
  if (s.role === 'lead' && nx === 2 && L < 2 && song) return 'build';
  let m = pool[((bar >> 1) * 7 + s.seedI) % pool.length]; if (m === 'armsUp' && s.prop === 'torch') m = 'torchHigh'; return m;
}
async function setWho(i, who) {
  const s = slots[i]; s.who = who; dropActor(s); dropProps(s); if (s.role === 'off') { place(); return; }
  const b = await built(who); if (s.who !== who) return; const a = new Actor(b, scene); s.a = a; a.echoAmt = 0; addMouth(a); s.cur = null;
  holdProp(s);
  place(); startMove(s, .01);
}
function setRole(i, role) { const s = slots[i]; const was = s.role; s.role = role; if (role === 'lead') s.sings = true; const ok = movesFor(role); if (!ok.includes(s.move)) s.move = ok[0];
  if (role === 'off') { dropActor(s); dropProps(s); place(); } else if (was === 'off' || !s.a) setWho(i, s.who); else { place(); startMove(s); } renderSlots(); }
function renderSlots() { if (ready) renderLive();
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

/* ---------- singing: hold to sing, and the holds kept with the song ---------- */
const h01 = x => { const v = Math.sin(x * 127.1) * 43758.5453; return v - Math.floor(v); };
let singRec = false, recT = -1, spans = [], spansFor = '';
function loadSpans() { if (spansFor === songName) return spans; spansFor = songName; try { spans = JSON.parse(localStorage.getItem('unquiet-stage-sing:' + songName) || '[]'); } catch (e) { spans = []; } return spans; }
function keepSpans() { try { if (songName) localStorage.setItem('unquiet-stage-sing:' + songName, JSON.stringify(spans)); } catch (e) { } singNote(); }
function singState(s, t) {
  if (!s.sings || s.role === 'off') return { on: false, mo: 0, heat: 0, ctl: false };
  const sp = songName ? loadSpans() : [], timed = words.some(w => isFinite(w.t)), live = song && playing(), voice = live ? (song.mouth[Math.floor(t * FPS)] || 0) : 0;
  const bt = clock * bpm / 60, k = Math.floor(bt * 2), syl = (.35 + .65 * h01(k * 7.13 + s.seedI)) * Math.pow(Math.max(0, Math.sin(Math.PI * (bt * 2 - k))), .7); // a syllable to every eighth note
  let on, src;
  if (s.singHold) { on = true; src = 'hold'; } else if (sp.length && audio && !(singRec && live)) { on = sp.some(([a, b]) => t >= a && t < b); src = 'spans'; }
  else if (timed && audio) { on = lineOn; src = 'words'; } else if (live) { on = voice > .08; src = 'voice'; } else { on = MIC_MOVES.has(s.cur); src = 'beat'; }
  const mo = !on ? (src === 'voice' ? voice : 0) : live ? Math.max(voice, .14 + .36 * syl) : .16 + .6 * syl;
  const heat = on ? (.3 + .35 * barLevel(Math.floor(bt / 4))) * (mo > .45 ? 1.2 : .85) : 0;
  return { on, mo, heat: Math.min(1, heat), ctl: src !== 'voice' && src !== 'beat' };
}
function singer() { return slots.find(s => s.a && s.sings && s.role === 'lead') || slots.find(s => s.a && s.sings) || slots[liveI]; }
function singDown() { const s = singer(); if (!s || s.singHold) return; s.singHold = true; s.holdFrom = audio ? audio.currentTime : 0; $('singBig').classList.add('holding'); $('singT').classList.add('holding'); }
function singUp() { const s = slots.find(x => x.singHold); if (!s) return; s.singHold = false; $('singBig').classList.remove('holding'); $('singT').classList.remove('holding');
  if (singRec && playing() && songName) { const a = s.holdFrom, b = audio.currentTime; if (b > a + .05) { loadSpans(); spans = spans.filter(([x, y]) => y <= a || x >= b); spans.push([a, b]); spans.sort((p, q) => p[0] - q[0]); keepSpans(); } } }
// recording runs over the song like tape: holds already there are wiped as the playhead passes them, unless you're holding
function singRecFrame(t) { if (!singRec || !playing() || !songName) { recT = -1; return; } loadSpans(); if (recT < 0 || t < recT || t - recT > 1) { recT = t; return; }
  const n = spans.length; spans = spans.filter(([a]) => !(a >= recT && a < t)); if (spans.length !== n) keepSpans(); recT = t; }
function singNote() { const n = songName ? loadSpans().length : 0; $('singNote').textContent = !songName ? 'Load a song first to keep your holds with it. Holding works any time.' : singRec ? `Recording: hold while the words are sung. Holds already there are replaced as the song passes them. ${n} kept.` : n ? `${n} holds kept for this song: they play back by themselves. Turn on Record to redo them.` : 'Hold while the words are sung: the mic comes up to the mouth and the mouth moves. Turn on Record to keep your holds with this song.'; }
// the face, when it's left to the song: the words' mood while a line is sung, how hard it's being sung, how loud the bar is
let lineMood = null, lineAct = null;
function autoFace(s, L, sg) {
  if (s.role === 'drums') { const p = s.drummer && s.drummer.plan[Math.floor(clock * bpm / 240)]; return p && (p.g === 'fill' || p.g === 'build') ? 'mad' : L === 2 ? 'fierce' : L === 0 ? 'shut' : 'calm'; }
  if (sg.on) { const w = words[lineI]; if (w && w.face && w.face !== 'auto') return w.face; if (lineMood && lineOn) return lineMood;
    if (s.cur === 'belt' || s.cur === 'scream') return sg.heat > .75 ? 'scream' : 'fierce'; return L === 2 ? 'fierce' : L === 0 ? ((lineI >> 1) % 2 ? 'shut' : 'sad') : 'calm'; }
  return L === 2 ? 'lift' : 'calm';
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
  blob.arrayBuffer().then(analyse).then(r => { song = r; bpm = r.bpm; $('bpm').value = Math.round(bpm * 10) / 10; $('off').value = r.off.toFixed(2); for (const s of slots) if (s.a) { s.a.setTempo(bpm); if (s.drummer) s.drummer.forget(-1e6); startMove(s, .1); } singNote();
    $('songNote').textContent = `Found ${Math.round(bpm)} BPM, beat one at ${r.off.toFixed(2)} s. Mouths follow the singing. If the beat feels off, tap along or nudge the numbers.`; })
    .catch(err => { console.warn(err); $('songNote').textContent = 'Could not read that song to find the beat. It will still play: tap the tempo in.'; });
  spansFor = ''; singNote(); for (const k in drumAsk) delete drumAsk[k];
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
  const sel = (k, cur, list) => `<select data-k="${k}"><option value="auto"${!cur || cur === 'auto' ? ' selected' : ''}>${k === 'act' ? 'Move: auto' : 'Face: auto'}</option>${k === 'act' ? `<option value="none"${cur === 'none' ? ' selected' : ''}>Move: none</option>` : ''}${list.map(([v, n]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
  $('lyrList').innerHTML = words.map((w, i) => `<div class="wl" data-i="${i}"><button data-k="go" title="Play from here">▶</button><input data-k="t" inputmode="decimal" value="${fmtT(w.t)}" placeholder="–"><input data-k="text" value="${w.text.replace(/"/g, '&quot;')}">
    <div class="wl2"><select data-k="shot">${opts(w.shot)}</select>${sel('act', w.act, ACTS_LIVE.filter(k => k !== 'auto').map(k => [k, ACT_N[k] || NAMES[k] || k]))}${sel('face', w.face, FACE_KEYS.map(k => [k, FACES[k].n]))}</div></div>`).join('');
  $('lyrList').querySelectorAll('.wl').forEach(row => { const i = +row.dataset.i;
    row.querySelector('[data-k=go]').onclick = () => { if (!audio) return; audio.currentTime = Math.max(0, (isFinite(words[i].t) ? words[i].t : 0) - 1); if (audio.paused) $('playS').click(); };
    row.querySelector('[data-k=t]').onchange = e => { words[i].t = e.target.value === '' ? NaN : +e.target.value; if (words.every(w => isFinite(w.t))) words.sort((a, b) => a.t - b.t); keepWords(); renderWords(); };
    row.querySelector('[data-k=text]').onchange = e => { words[i].text = e.target.value; keepWords(); };
    row.querySelector('[data-k=shot]').onchange = e => { words[i].shot = e.target.value; keepWords(); };
    row.querySelector('[data-k=act]').onchange = e => { words[i].act = e.target.value; keepWords(); };
    row.querySelector('[data-k=face]').onchange = e => { words[i].face = e.target.value; keepWords(); }; });
  const n = words.filter(w => isFinite(w.t)).length; $('lyrNote').textContent = words.length ? `${words.length} lines, ${n} timed.${n < words.length ? ' Tap timing sets the rest.' : ''}` : ''; lineI = -2;
}
function useWords(txt) { words = parseWords(txt); keepWords(); renderWords(); }
$('lyrUse').onclick = () => useWords($('lyrText').value);
$('lyrLoad').onclick = () => $('lyrFile').click();
$('lyrFile').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { $('lyrText').value = t; useWords(t); }); };
$('lyrSave').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([toLRC()], { type: 'text/plain' })); a.download = (songName.replace(/\.[^.]+$/, '') || 'song') + '.lrc'; try { a.click(); } catch (e) { } $('lyrText').value = toLRC(); $('lyrNote').textContent = 'Saved. The timed words are also in the box above, to copy.'; };
for (const id of ['lyrCap', 'lyrShots', 'lyrActs']) $(id).onclick = () => $(id).classList.toggle('on');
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
    const rd = readLine(w && w.text); lineMood = rd.face; lineAct = w && w.act && w.act !== 'auto' ? (w.act === 'none' ? null : w.act) : rd.act;
    // a line can move the singer: "fall" to the knees, "run", "up" ... for a couple of bars, then back to following the song
    if (w && playing() && lineAct && $('lyrActs').classList.contains('on')) { const bar = Math.floor(clock * bpm / 240); for (const s of slots) if (s.a && s.sings && s.move === 'auto' && s.role !== 'drums') { s.once = { m: lineAct, until: bar + 2 }; startMove(s, .25); } }
    if (w && playing() && $('lyrShots').classList.contains('on')) { const si = slots.findIndex(s => s.a && s.sings); if (si >= 0) focus = si;
      let k = w.shot; if (k === 'auto') { const pool = ['close', 'miccam', 'face', 'push', 'front', 'handheld', 'low', 'zoom', 'miccam', 'whip'].filter(x => x !== shot); k = pool[(i * 5 + 3) % pool.length]; } setShot(k); lastCutBar = Math.floor(clock / (60 / bpm) / 4); } }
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
const SHOTS = { wide: 'Wide', front: 'Front', close: 'Close-up', face: 'Face', portrait: 'Portrait', miccam: 'Mic cam', push: 'Push in', pull: 'Pull out', crane: 'Crane down', truck: 'Slide past', whip: 'Whip pan', zoom: 'Zoom hits', handheld: 'Handheld',
  low: 'Low', side: 'Side', behind: 'Behind the band', orbit: 'Orbit', drums: 'On drums', overkit: 'Over the kit', kick: 'Kick cam', sticks: 'Sticks', iso: 'Game view', broll: 'B-roll' };
const CLOSE_SHOTS = new Set(['close', 'face', 'miccam', 'push', 'handheld', 'zoom']), DRUM_SHOTS = new Set(['drums', 'overkit', 'kick', 'sticks']);
let shot = 'wide', shotT = 0, focus = 0, lastCutBar = -1, brollBack = 'wide';
function setShot(k) { if (k === 'top') k = 'crane'; if (!SHOTS[k]) k = 'wide'; if (k === 'broll') { if (!startBroll()) k = 'wide'; else if (shot !== 'broll') brollBack = shot; } else broll = null;
  shot = k; shotT = 0; document.querySelectorAll('#shots button').forEach(b => b.classList.toggle('on', b.dataset.s === k)); }
// what to cut to: close on the singer while they sing, the kit when the drummer goes round it, the wide and moving shots (and B-roll) in between
function pickShot(bar) {
  const dr = drumSlot(), fill = dr && dr.drummer && /fill|build/.test((dr.drummer.plan[bar] || {}).g || ''), sing = slots.some(s => s.a && s.singing);
  let pool = fill ? ['sticks', 'overkit', 'kick', 'drums'] : sing ? ['close', 'face', 'miccam', 'push', 'handheld', 'zoom', 'front', 'low', 'whip']
    : ['wide', 'crane', 'truck', 'behind', 'side', 'orbit', 'pull', 'low', 'front', ...(dr ? ['drums', 'overkit', 'kick', 'sticks'] : []), ...($('brollOn').classList.contains('on') && BUILT.Ode ? ['broll', 'broll'] : [])];
  if (!dr) pool = pool.filter(k => !DRUM_SHOTS.has(k)); pool = pool.filter(k => k !== shot); return pool[Math.floor(Math.random() * pool.length)] || 'wide';
}
const drumSlot = () => slots.find(s => s.a && s.role === 'drums' && s.drummer);
/* ---------- B-roll: the game's own scenes (the Lighting, the tower, the Stilled, the glaze, Sable's book, the Red Hour, the Quiet Room, the coat, the fall), cut in for a bar or two ---------- */
const BROLL = {}; let broll = null, brollI = Math.floor(Math.random() * 9);
// like the shots, the B-roll listens to the words: a line about falling cuts to the gate, a line about a room to the Quiet Room
const BROLL_WORDS = [['fall', /\b(fall|falling|fell|drop|gravity|sky|air|jump)/], ['lighting', /\b(light|lights|torch|fire|flame|burn|glow|lamp|spark)/], ['city', /\b(city|street|tower|town|roof|skyline|view)/],
  ['watchers', /\b(eyes|watch|watching|stare|staring|seen|crowd)/], ['ward', /\b(cold|peace|white|glaze|numb|still)/], ['book', /\b(write|wrote|written|word|words|letter|page|book|name|map|ink)/],
  ['redhour', /\b(red|knee|knees|kneel|count|counted|bell|bells|pray|blood|bow)/], ['cell', /\b(room|wall|walls|alone|door|inside|lock|locked|sleep|ceiling|hum)/], ['coat', /\b(coat|jacket|wear|gave|give|hand|over the wall)/], ['map', /\b(home|road|way|lost|far|miles|walk|path)/], ['letters', /\b(letter|letters|paper|read|said|say|voice|voices|unsaid)/],
  ['torches', /\b(friend|together|we|us|stand|army|back)/], ['field', /\b(grass|green|quiet|rest|lay|lie|afternoon|sun|breathe)/], ['walkback', /\b(again|back|fail|failed|lose|lost it|tired|carry)/], ['morning', /\b(morning|dawn|wake|woke|sunrise|new day)/],
  ['watch', /\b(wait|waiting|night|sleep|awake|watch over|come home)/], ['stair', /\b(climb|up|higher|rise|step|steps|stairs)/]];
function brollFor() {
  const w = words[lineI] || words[lineI + 1], txt = (w && w.text || '').toLowerCase();
  const hits = txt ? BROLL_WORDS.filter(([k, re]) => re.test(txt) && VISION_KEYS.includes(k) && k !== lastBroll).map(h => h[0]) : [];
  let k = hits.length ? hits[Math.floor(Math.random() * hits.length)] : null;
  for (let n = 0; !k || k === lastBroll; n++) { k = VISION_KEYS[brollI++ % VISION_KEYS.length]; if (n > 20) break; }
  return lastBroll = k;
}
let lastBroll = null;
function startBroll() {
  const O = BUILT.Ode; if (!O) return false; const k = brollFor();
  let v = BROLL[k]; if (!v || k === 'lighting' || k === 'redhour' || k === 'cell' || k === 'coat') { if (v) v.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); v = BROLL[k] = visionScene(k, { built: O, weapon: 'rattle', other: BUILT.Pell, calder: BUILT.Calder, cast: [BUILT.Pell, BUILT.Calder, BUILT.Sable].filter(Boolean) }); v.t = 0; }
  const start = k === 'lighting' ? 2 + Math.random() * 3 : k === 'redhour' || k === 'cell' || k === 'coat' ? Math.random() * 3 : Math.random() * 6; for (; v.t < start; v.t += 1 / 15) { v.upd(v.t, 1 / 15); v.ode.update(1 / 15, v.t); } // into the scene a little way
  broll = { k, v, t: 0, len: Math.max(3.5, 8 * 60 / bpm) }; return true;
}
function brollFrame(dt) {
  const v = broll.v; broll.t += dt; v.t += dt; v.upd(v.t, dt); v.ode.vx = v.ode.vx || 0; v.ode.update(dt, v.t); G.uTime.value = v.t;
  if (v.cam.aspect !== cam.aspect) { v.cam.aspect = cam.aspect; v.cam.updateProjectionMatrix(); }
  if (cam.__ox || cam.__oy) v.cam.setViewOffset(innerWidth, innerHeight, cam.__ox, cam.__oy, innerWidth, innerHeight); else v.cam.clearViewOffset();
  G.uView && G.uView.value.copy(v.cam.position).sub(v3.set(v.ode.x, 1.5, v.ode.z)).normalize();
  if (broll.t > broll.len) setShot(brollBack === 'broll' ? 'wide' : brollBack);
}
function warmBroll() { if (!BUILT.Ode) return; const k = VISION_KEYS.find(x => !['lighting', 'redhour', 'cell', 'coat'].includes(x) && !BROLL[x]); if (!k) return; BROLL[k] = visionScene(k, { built: BUILT.Ode, weapon: 'rattle' }); BROLL[k].t = 0; setTimeout(warmBroll, 1500); }
$('shots').innerHTML = Object.entries(SHOTS).map(([k, n]) => `<button data-s="${k}">${n}</button>`).join(''); document.querySelectorAll('#shots button').forEach(b => b.onclick = () => { lastCutBar = Math.floor(clock / (60 / bpm) / 4); setShot(b.dataset.s); });
const v3 = new THREE.Vector3(), look = new THREE.Vector3(), camP = new THREE.Vector3(0, 3, 11), camL = new THREE.Vector3(0, 1.3, 0);
function headOf(s) { const a = s && s.a; if (!a) return v3.set(0, 1.6, 0); const b = a.rig.by ? a.rig.by.head : null; if (b && b.getWorldPosition) return b.getWorldPosition(v3); return v3.set(a.x, 1.55 + .32, a.z); }
const ez = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, ez3 = u => { u = Math.max(0, Math.min(1, u)); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
// the middle of a face, which way it looks, and its right: for shots that find it
function faceOf(s) { const a = s && s.a; if (!a) return null; a.group.updateMatrixWorld(true); const hb = a.rig.by.head, c = hb.getWorldPosition(new THREE.Vector3()), up = new THREE.Vector3(0, 1, 0).transformDirection(hb.matrixWorld);
  c.addScaledVector(up, .085 * a.K.hs); const f = new THREE.Vector3(0, 0, 1).transformDirection(hb.matrixWorld); f.y *= .3; f.normalize(); const r = new THREE.Vector3().crossVectors(up, f).normalize(); return { c, f, r }; }
const hn = (t, k) => Math.sin(t * 1.3 + k) * .6 + Math.sin(t * 2.9 + k * 2) * .3 + Math.sin(t * 7.1 + k * 3) * .1; // a hand's unsteadiness
function shotFrame(dt) {
  shotT += dt; const dr = +$('drift').value, t = shotT, live = slots.filter(s => s.a), bars2 = 8 * 60 / bpm; let fov = 32, rigid = false, direct = false;
  const fs = slots[focus] && slots[focus].a ? slots[focus] : live[0];
  if (shot === 'wide') { camP.set(Math.sin(t * .1) * 1.2 * dr, 3.1, 11.5 - t * .12 * dr); camL.set(0, 1.4, -.5); }
  else if (shot === 'front') { camP.set(Math.sin(t * .15) * .8 * dr, 1.7, 7 - t * .1 * dr); camL.set(0, 1.45, 0); fov = 30; }
  else if (shot === 'close') { const h = headOf(fs).clone(), a = fs ? fs.a : null, yw = a ? a.yaw : 0; camP.set(h.x + Math.sin(yw + .35 + Math.sin(t * .3) * .1 * dr) * 2.4, h.y - .05, h.z + Math.cos(yw + .35) * 2.4); camL.copy(h).y -= .12; fov = 24; }
  else if (shot === 'low') { camP.set(1.6 + Math.sin(t * .2) * .5 * dr, .55, 5.2); camL.set(0, 1.9, 0); fov = 44; }
  else if (shot === 'side') { camP.set(8.5, 2.1 + Math.sin(t * .2) * .3 * dr, 1.5 - t * .15 * dr); camL.set(0, 1.3, -.2); }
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
  else if (shot === 'portrait') { const F = faceOf(fs); if (F) { camP.copy(F.c).addScaledVector(F.f, .8 + Math.sin(t * .4) * .04 * dr).addScaledVector(F.r, .1 + Math.sin(t * .2) * .06 * dr); camP.y += .01; camL.copy(F.c); camL.y -= .012; } fov = 19; direct = shotT > .05; }
  else if (shot === 'face') { const F = faceOf(fs); if (F) { camP.copy(F.c).addScaledVector(F.f, .74 + Math.sin(t * .4) * .05 * dr).addScaledVector(F.r, .36 + Math.sin(t * .23) * .05 * dr); camP.y += .02; camL.copy(F.c); camL.y -= .015; } fov = 20; direct = shotT > .05; }
  else if (shot === 'push' || shot === 'pull') { // a slow dolly straight in to the face over two bars (or back out of it to the whole stage)
    const F = faceOf(fs); if (F) { const D = Math.max(3, bars2), u = ez(shot === 'push' ? t / D : 1 - t / D), dist = 9.5 - 8.3 * u;
      camP.copy(F.c).addScaledVector(F.f, dist).addScaledVector(F.r, .3 * u + .8 * (1 - u)); camP.y = F.c.y + .02 + (1 - u) * 1.6; camL.lerpVectors(v3.set(0, 1.35, -.4), F.c, u); fov = 30 - 6 * u; } direct = true; }
  else if (shot === 'crane') { // starts high over the stage looking straight down, comes down and round, and pushes in to the front
    const u = ez(t / Math.max(3.5, bars2)), an = -.75 * (1 - u), rad = 1.2 + 5.2 * u; camP.set(Math.sin(an) * rad, 13.5 - 11.7 * ez3(u), Math.cos(an) * rad + .3); camL.set(0, .25 + 1.2 * u, -.6 + .5 * u); fov = 42 - 12 * u; direct = true; }
  else if (shot === 'truck') { const D = Math.max(5, bars2 * 2), u = t / D, x = -6.5 + 13 * ez(u); camP.set(x, 1.45 + Math.sin(u * 3) * .1, 5.4); camL.set(x * .3, 1.4, -.5); fov = 30; direct = true; }
  else if (shot === 'whip') { // locked off and long, snapping from one of the band to the next on each bar
    const order = live.slice().sort((p, q) => p.x - q.x), bar = Math.floor(clock / (60 / bpm) / 4), i = ((bar % order.length) + order.length) % order.length, j = (i + order.length - 1) % order.length;
    const into = (clock / (60 / bpm) / 4) % 1, w = ez3(Math.min(1, into * (60 / bpm) * 4 / .24)), A = headOf(order[j]).clone(), Bh = headOf(order[i]).clone(); A.y -= .25; Bh.y -= .25;
    camP.set(0, 1.75, 7.5); camL.lerpVectors(A, Bh, shotT < .05 ? 1 : w); fov = 16; direct = true; }
  else if (shot === 'zoom') { // the lens punches in on the one and kicks on the backbeat
    const F = faceOf(fs), c = F ? F.c : v3.set(0, 1.5, 1); camP.set(c.x + .5, c.y - .15, c.z + 4.6); camL.set(c.x, c.y - .18, c.z); fov = 27 - downbeat * 11 - pulse * 2.5; camP.x += (h01(clock * 60) - .5) * .05 * downbeat; camP.y += (h01(clock * 61) - .5) * .05 * downbeat; direct = true; }
  else if (shot === 'handheld') { const F = faceOf(fs), c = F ? F.c : v3.set(0, 1.5, 1);
    camP.set(c.x + 1.1 + hn(t, 1) * .25, c.y - .1 + hn(t, 2) * .1, c.z + 3.1 + hn(t, 3) * .2); camL.set(c.x + hn(t, 4) * .08, c.y - .25 + hn(t, 5) * .05, c.z); fov = 30; }
  else if (shot === 'behind') { camP.set(.7 + Math.sin(t * .15) * .8 * dr, 2.1, -4.3); camL.set(0, 1.3, 7); fov = 44; }
  else if (shot === 'overkit' || shot === 'kick' || shot === 'sticks') { const d = live.find(s => s.role === 'drums' && s.kit); if (d) { const K = d.kit; K.updateMatrixWorld(true);
      if (shot === 'overkit') { const an = t * .18; K.localToWorld(camP.set(Math.sin(an) * .5, 2.35, .7 + Math.cos(an) * .3)); K.localToWorld(camL.set(0, .7, .35)); fov = 44; }
      else if (shot === 'kick') { K.localToWorld(camP.set(.34 + Math.sin(t * .3) * .05, .5, 1.7)); camL.copy(headOf(d)); camL.y -= .25; fov = 52; }
      else { K.localToWorld(camP.set(1.05 + Math.sin(t * .25) * .08, 1.38, .12 + Math.sin(t * .2) * .1)); K.localToWorld(camL.set(.02, .82, .4)); fov = 34; } } else { camP.set(0, 3, 10); camL.set(0, 1.3, 0); } }
  else if (shot === 'broll') { if (broll) { brollFrame(dt); return; } }
  if (cam.aspect < 1.5 && !rigid) { const wide = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * 1.5 / cam.aspect) * 180 / Math.PI; fov = Math.min(70, fov + (wide - fov) * .8); } // tall screens and vertical video see the same width of stage
  // keep the band clear of the panel: on a phone it sits at the bottom, on a wider screen down the left
  const W = innerWidth, H = innerHeight, ox = -Math.round(cover.l / 2), oy = Math.round(cover.b / 2);
  if (ox !== cam.__ox || oy !== cam.__oy) { cam.__ox = ox; cam.__oy = oy; if (ox || oy) cam.setViewOffset(W, H, ox, oy, W, H); else cam.clearViewOffset(); }
  const near = rigid ? .02 : .1; if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); }
  if (!rigid) { const k = shotT < .05 || direct ? 1 : Math.min(1, dt * 6); cam.position.lerp(camP, k); look.lerp(camL, k); cam.lookAt(look); } if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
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
    if (one) for (const s of slots) if (s.a && s.move === 'auto') { const m = autoMove(s, bar); const ended = s.once && bar >= s.once.until; if (ended) s.once = null; if (s.role !== 'drums' && m !== s.cur && (bar % 2 === 0 || ended || m === 'build' || s.cur === 'build')) startMove(s, .3); } if (one && every && bar - lastCutBar >= every && bar >= 0 && !(lineOn && $('lyrShots').classList.contains('on'))) { lastCutBar = bar; const k = pickShot(bar), si = slots.findIndex(s => s.a && s.singing), live = slots.map((s, i) => s.a ? i : -1).filter(i => i >= 0); focus = CLOSE_SHOTS.has(k) && si >= 0 ? si : live[Math.floor(Math.random() * live.length)] ?? 0; setShot(k); }
    else if (one && every && bar >= 0 && shot !== 'broll' && !DRUM_SHOTS.has(shot)) { const d = drumSlot(); if (d && d.drummer.bar(bar).g === 'fill' && !lineOn) { lastCutBar = bar; setShot(['sticks', 'overkit', 'kick'][bar % 3]); } } }
  pulse = Math.max(0, pulse - dt * 5); downbeat = Math.max(0, downbeat - dt * 3);
  $('beatN').textContent = `${Math.floor(Math.max(0, beat) / 4) + 1}.${((Math.max(0, beat) % 4) + 1)}`;
  G.uTime.value = clock; const tNow = audio ? audio.currentTime : clock, lvl = barLevel(Math.floor(beat / 4));
  for (const s of slots) { const a = s.a; if (!a) continue; a.vx = a.vz = 0;
    for (const sl of a.slots) if (sl.c.loop && !sl.out) { const len = sl.c.dur / sl.sp; sl.t = (((clock % len) + len) % len) * sl.sp - dt * sl.sp; } // locked to the clock, not to the frame rate
    a.update(dt, clock); a.yaw = s.yaw;
    if (s.drummer) s.drummer.frame(clock, bpm, dt);
    // singing: when, and how wide the mouth is, from your holds, the timed words, or the voice in the song
    const sg = singState(s, tNow); s.singing = sg.on;
    s.mo = (s.mo || 0) + (sg.mo - (s.mo || 0)) * Math.min(1, dt * (sg.mo > (s.mo || 0) ? 28 : 12));
    if (s.mo > .05) a.rig.by.head.rotation.x -= s.mo * .05;
    const fk = s.face && s.face !== 'auto' ? s.face : autoFace(s, lvl, sg);
    faceFrame(s, a, { face: fk, sing: s.mo * (+$('mouthAmt').value), heat: sg.heat, cam: CLOSE_SHOTS.has(shot) && slots[focus] === s ? cam.position : null }, dt, clock);
    s.faceNow = fk; micGrip(s, dt, sg.ctl ? (sg.on ? 1 : 0) : null); }
  singRecFrame(tNow);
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
  const mode = +$('filter').value, S = broll && shot === 'broll' ? broll.v.scene : scene, C = broll && shot === 'broll' ? broll.v.cam : cam; if (shot !== 'miccam' && !mode) { renderer.render(S, C); return; }
  const w = renderer.domElement.width, h = renderer.domElement.height; if (rt.width !== w || rt.height !== h) rt.setSize(w, h); fish.uniforms.asp.value = w / h;
  fish.uniforms.k.value = shot === 'miccam' ? .55 : 0; fish.uniforms.mode.value = mode; fish.uniforms.tm.value = clock; fish.uniforms.res.value.set(w, h);
  renderer.setRenderTarget(rt); renderer.render(S, C); renderer.setRenderTarget(null); renderer.render(fsScene, fsCam);
}
let slowT = 0, fastT = 0;
function frame(now) { const raw = (now - t0) / 1000, dt = Math.min(.05, raw); t0 = now;
  // if frames run long, drop the resolution a step (and win some back when there is room)
  if (raw > 1 / 40 && raw < .5) slowT += raw; else slowT = Math.max(0, slowT - raw * .5);
  if (raw < 1 / 55) fastT += raw; else fastT = 0;
  if (slowT > 1.2 && PR > .6) { PR = Math.max(.6, PR - .2); slowT = 0; fastT = 0; resize(); }
  else if (fastT > 6 && PR < Math.min(devicePixelRatio || 1, COARSE ? 1.5 : 2)) { PR = Math.min(PR + .1, devicePixelRatio || 1); fastT = 0; resize(); }
  tick(dt); render(); }

/* ---------- the live pad ---------- */
let liveI = 0;
function liveSlots() { return slots.map((s, i) => [s, i]).filter(([s]) => s.a && s.role !== 'drums'); }
function renderLive() {
  const ls = liveSlots(); if (!ls.some(([, i]) => i === liveI) && ls.length) liveI = ls[0][1];
  $('liveWho').innerHTML = ls.map(([s, i]) => `<option value="${i}"${i === liveI ? ' selected' : ''}>${s.who}</option>`).join('') || '<option>Nobody out front</option>';
  const s = slots[liveI], cur = s && (s.once ? s.once.m : s.move);
  $('acts').innerHTML = ACTS_LIVE.map(k => `<button data-m="${k}" class="${cur === k ? 'on' : ''}">${ACT_N[k]}</button>`).join('');
  $('faces').innerHTML = ['auto', ...FACE_KEYS].map(k => `<button data-f="${k}" class="${((s && s.face) || 'auto') === k ? 'on' : ''}">${k === 'auto' ? 'Auto' : FACES[k].n}</button>`).join('');
  const d = drumSlot(); $('grooves').innerHTML = d ? ['auto', ...GROOVE_KEYS.filter(k => k !== 'fill')].map(k => `<button data-g="${k}" class="${d.move === k ? 'on' : ''}">${k === 'auto' ? 'Auto' : GROOVES[k].n}</button>`).join('') : '<div class="note">Put someone on Drums in the Band tab.</div>';
  $('acts').querySelectorAll('button').forEach(b => b.onclick = () => act(liveI, b.dataset.m));
  $('faces').querySelectorAll('button').forEach(b => b.onclick = () => { const s = slots[liveI]; if (s) { s.face = b.dataset.f; renderLive(); } });
  $('grooves').querySelectorAll('button').forEach(b => b.onclick = () => groove(b.dataset.g));
}
$('liveWho').onchange = e => { liveI = +e.target.value; renderLive(); };
// a move from the pad: for two bars and then back to following the song (or kept, with that turned off)
function act(i, m) { const s = slots[i]; if (!s || !s.a) return; const bar = Math.floor(clock * bpm / 240);
  if (m === 'auto') { s.move = 'auto'; s.once = null; } else if ($('liveBack').classList.contains('on') && s.move === 'auto') s.once = { m, until: bar + 2 + ((clock * bpm / 60) % 4 > 2.5 ? 1 : 0) }; else { s.move = m; s.once = null; }
  startMove(s, .2); renderLive(); renderSlots(); }
function groove(k) { const d = drumSlot(); if (!d) return; d.move = k; d.drummer.forget(Math.floor(clock * bpm / 240)); renderLive(); renderSlots(); }
// a fill or a crash, now: this bar if it's early enough, or the next
function drumNow(what) { const d = drumSlot(); if (!d) return; const b = clock * bpm / 240, bar = Math.floor(b) + ((b % 1) > .4 ? 1 : 0); drumAsk[bar] = what; if (what === 'fill') delete drumAsk[bar + 1]; d.drummer.forget(bar); }
$('dFill').onclick = () => drumNow('fill'); $('dCrash').onclick = () => drumNow('crash');
for (const id of ['singBig', 'singT']) { const el = $(id); el.onpointerdown = e => { e.preventDefault(); singDown(); try { el.setPointerCapture(e.pointerId); } catch (err) { } }; el.onpointerup = el.onpointercancel = el.onlostpointercapture = () => singUp(); el.oncontextmenu = e => e.preventDefault(); }
$('singRec').onclick = () => { singRec = !singRec; $('singRec').classList.toggle('on', singRec); $('singRec').textContent = singRec ? '● Recording holds' : 'Record holds'; recT = -1; singNote(); };
$('singClear').onclick = () => { if (!songName) return; spans = []; spansFor = songName; keepSpans(); };
$('liveBack').onclick = () => $('liveBack').classList.toggle('on'); $('brollOn').onclick = () => $('brollOn').classList.toggle('on');
const KEYS = { j: 'jump', r: 'runInPlace', d: 'dance', k: 'kneelSing', w: 'windmill', m: 'crowd', t: 'twitch', b: 'belt', a: 'auto' };
addEventListener('keyup', e => { if (e.key.toLowerCase() === 's') singUp(); });

/* ---------- frame and record ---------- */
$('clean').onclick = () => document.body.classList.add('clean'); $('show').onclick = () => document.body.classList.remove('clean');
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA' || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase();
  if (k === 'h') document.body.classList.toggle('clean'); if (k === 's' && !e.repeat) singDown(); if (KEYS[k] && !e.repeat) act(liveI, KEYS[k]); if (k === 'f') drumNow('fill'); if (k === 'c') drumNow('crash'); if (k === ' ') { if (tapping >= 0) tapLine(); else $('tap').click(); e.preventDefault(); } const i = Object.keys(SHOTS).indexOf(shot); if (k >= '1' && k <= '9') { const ks = Object.keys(SHOTS); if (ks[+k - 1]) setShot(ks[+k - 1]); } });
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
  ready = true; renderSlots(); renderLive(); singNote(); setShot('wide'); $('load').remove(); setTimeout(warmBroll, 4000);
  window.__stage = { CL: CLIPS, slots, setWho, setRole, setShot, setLook, tick: dt => { tick(dt); render(); }, setSetting, showCard, get song() { return song; }, analyse, set bpm(v) { bpm = v; for (const s of slots) if (s.a) s.a.setTempo(v); }, get clock() { return clock; }, setMove: (i, m) => { slots[i].move = m; startMove(slots[i], .01); renderSlots(); }, stopRAF: () => { stop = true; }, act, groove, drumNow, singDown, singUp, setFace: (i, f) => { slots[i].face = f; }, setProp: (i, k) => { slots[i].prop = k; holdProp(slots[i]); }, get shot() { return shot; }, get scene() { return scene; }, get cam() { return cam; }, get broll() { return broll; }, get audio() { return audio; }, set focus(i) { focus = i; }, pickShot, render, get words() { return words; }, useWords, ready: true };
  requestAnimationFrame(function loop(n) { if (stop) return; frame(n); requestAnimationFrame(loop); });
})().catch(e => { $('msg').textContent = 'Could not set up the stage: ' + e.message; console.error(e); });
let stop = false;
