// UNQUIET: a roguelite in the silent city of Halcyon, played with Severed Identity characters.
import * as THREE from './three.module.min.js';
import { buildCharacter } from './si-build.js';
import { G, surfMat } from './si-mat.js';
import { makePost } from './post.js';
import { Actor, FX, ECHO_Q } from './si-anim.js';
import { CAST, STILLED, BELLWARDEN, HOLLIS, VELL, MERETH, CORRA, ISMAY, AUREL, COATS, ODE_LOOK } from './cast.js';
import { regalia } from './regalia.js';
import { sealMark, slamMark, slamMarkSet, chopMark, chopMarkSet, humMark, soundRing, soundRingSet, shotModel, shotSpin, lungeMark, lungeMarkSet, snuffMark, lampPool, gazeMark, zoneTex, veilTex } from './fx.js';
import { ROUTE, ROOMS, DISTRICTS as DIST, GATE, SPIRE, HALF, DOORX, buildRoom, clearAt, pushOut } from './levels.js';
import { createAudio } from './audio.js';
import { pad, BTN, focusables, moveFocus } from './pad.js';
import { pickTalk, hasNew } from './dialogue.js';
import { HUB, buildCamp } from './hub.js';
import { PAGES, SONGS_L } from './lyrics.js';
import { TAPES, LOST } from './collect.js';
import { RELICS, relicMesh, cairnMesh } from './relics.js';
import { createVisions, VISION_KEYS, VISION_INFO } from './visions.js';

const $ = id => document.getElementById(id);
const RULES = [
  { k: 'soft', h: "Keep your teeth together.", n: 'Speak softly', d: 'Every Stilled, moth and kite has a quarter more life.' },
  { k: 'grey', h: "If you feel a little out of place, there's a gentleman who'll fix your face.", n: 'Wear the grey', d: 'Everything in Halcyon hits 20% harder.' },
  { k: 'gather', h: "Everybody's standing in line.", n: 'Gather together', d: 'Every wave brings one more Stilled.' },
  { k: 'lamp', h: "Kill the light. Shade the windows. Bolt the doors.", n: 'No lamp after dark', d: 'Mending at a door heals half as much.' },
  { k: 'bow', h: "Good morning to the man upstairs.", n: 'Bow to the Seven', d: 'Orsolo and Hollis have a third more life.' },
  { k: 'still', h: "We noticed a significant lack of movement. Congratulations.", n: 'Keep still', d: 'Dashes recharge 30% slower.' },
  { k: 'eyes', h: "Watch the walls. The walls are watching back.", n: 'Mind the Eyes', d: 'Everything in Halcyon moves 12% faster.' }
];
const HN = HALF, YEL = '#3fd6c8', RED = '#a24cff', CAMP = new THREE.Vector3(60, 0, 0);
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
const post = makePost(renderer), abyss = new THREE.Color(0x070806); // the look, and the colour of the dark around each place
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 200);
const ISO = new THREE.Vector3(1, 1.12, 1).normalize(), camT = new THREE.Vector3(), camP = new THREE.Vector3();
let W = 0, H = 0, DPR = 1, zoom = 4.2, zoomT = 4.2, shake = 0;
// three save slots; the slot in use is remembered, and switching reloads the page
const SLOT_KEY = 'unquiet-slot', slotKey = i => i ? `unquiet-v1-s${i}` : 'unquiet-v1';
let slot = 0; try { slot = Math.max(0, Math.min(2, +localStorage.getItem(SLOT_KEY) || 0)); } catch (e) { }
let SK = slotKey(slot); let wiping = false; let save; try { save = JSON.parse(localStorage.getItem(SK)); } catch (e) { }
// what each button does: rebindable on the Controls screen. Movement, aiming, Esc/Enter and the A/B menu buttons stay fixed
const DEF_BINDS = () => ({ kb: { strike: ['j'], dash: [' ', 'shift'], noise: ['q'], spark: ['r'], layer: ['f'], call: ['c'], use: ['e'], map: ['tab'] }, pad: { strike: [2, 7], dash: [0, 4], noise: [3], spark: [1, 6], layer: [5], call: [12, 11], use: [0], map: [8] } });
// a save as the game expects it: every field present, old settings carried forward
function normSave(save) {
  save = Object.assign({ embers: 0, runs: 0, wins: 0, hpLv: 0, dmgLv: 0, forkLv: 0, best: 0, furthest: 0, deaths: 0, seen: [], visions: [], last: null, hints: [], journal: [], jNew: [], scrap: 0, pages: [], proj: {}, gear: ['rattle'], weapon: 'rattle', coats: ['rust'], coat: 'rust', wlv: {}, charm: null, layers: ['encore'], layer: 'encore', tapes: [], lost: [], rules: [], rulesBest: 0, relics: [], verses: [] }, save || {});
  save.opts = Object.assign({ sfx: .8, mus: .75, shk: 1, fx: 1, q: touch ? 1 : 2, rumV: 1, dz: .2, aim: 1, hints: true, assist: false, fps: false, txt: 0, spd: 1, flash: 0, hc: 0, hold: 0, inst: 0, tbs: 1, left: 0 }, save.opts || {});
  if (save.opts.rum === false) { save.opts.rumV = 0; delete save.opts.rum; }
  { const d = DEF_BINDS(), b = save.opts.binds; if (b && b.pad && !b.pad.layer && Array.isArray(b.pad.noise) && b.pad.noise.includes(5) && b.pad.noise.length > 1) b.pad.noise = b.pad.noise.filter(x => x !== 5); if (!b || !b.kb || !b.pad) save.opts.binds = d; else for (const dev of ['kb', 'pad']) for (const a in d[dev]) if (!Array.isArray(b[dev][a]) || !b[dev][a].length) b[dev][a] = d[dev][a]; }
  return save;
}
save = normSave(save);
const store = () => { if (wiping) return; try { localStorage.setItem(SK, JSON.stringify(save)); } catch (e) { } };
const O = save.opts;
// accessibility: text size, contrast, touch layout and button size live on the page itself
function applyA11y() { const b = document.body.classList; b.toggle('tx1', O.txt === 1); b.toggle('tx2', O.txt === 2); b.toggle('hc', !!O.hc); b.toggle('lefty', !!O.left); document.documentElement.style.setProperty('--tbs', O.tbs || 1); }
const TS = () => [1, 1.15, 1.3][O.txt || 0];
applyA11y(); pad.strength = O.rumV; pad.dz = O.dz; const qCap = () => Math.min(devicePixelRatio || 1, [1, 1.5, 2][O.q]);
// each body's ghosts: no hands on them in the game (they're a few pixels); below high detail, or on a phone, only Ode keeps the second ghost and no ghost casts a shadow
const echoQ = () => { ECHO_Q.hands = false; ECHO_Q.second = O.q >= 2 && !touch; ECHO_Q.shadow = O.q >= 2 && !touch; ECHO_Q.garment = O.q >= 2 && !touch; }; echoQ();
let dprCap = qCap();
const addShake = v => { shake = Math.max(shake, v * O.shk); };
function resize() {
  DPR = dprCap; W = innerWidth; H = innerHeight;
  renderer.setPixelRatio(DPR); renderer.setSize(W, H, false); ov.width = W * DPR; ov.height = H * DPR; post.resize(W * DPR, H * DPR);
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
const floorMat = surfMat(envU(), [.2, .205, .2]), wallMat = surfMat(envU(), [.21, .22, .2]);
const basic = (color, opacity, add) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
// the arena: HN metres from the middle to each wall. Two doors in the north wall at x = -DOORX and DOORX
{
  const L = HN * 2, T = .6, Wh = 3.2, dw = 2; G.uHalf.value = HN;
  mesh(attrs(new THREE.BoxGeometry(L, 1, L), 8), floorMat, 0, -.5, 0);
  mesh(attrs(new THREE.BoxGeometry(T, Wh, L + T), 9), wallMat, -HN - T / 2, Wh / 2, -T / 2);
  const segs = [[-HN - T, -DOORX - dw / 2], [-DOORX + dw / 2, DOORX - dw / 2], [DOORX + dw / 2, HN + T]];
  for (const [a, b] of segs) mesh(attrs(new THREE.BoxGeometry(b - a, Wh, T), 9), wallMat, (a + b) / 2, Wh / 2, -HN - T / 2);
  for (const x of [-DOORX, DOORX]) mesh(attrs(new THREE.BoxGeometry(dw, .8, T), 9), wallMat, x, Wh - .4, -HN - T / 2);
  // the walls get a plinth, a cornice, and pilasters framing the doors
  mesh(attrs(new THREE.BoxGeometry(.22, .32, L), 9), wallMat, -HN + .08, .16, 0); mesh(attrs(new THREE.BoxGeometry(.4, .22, L + .9), 9), wallMat, -HN - .1, Wh + .08, -.3);
  for (const [a, b] of segs) mesh(attrs(new THREE.BoxGeometry(Math.min(b, HN) - Math.max(a, -HN), .32, .22), 9), wallMat, (Math.min(b, HN) + Math.max(a, -HN)) / 2, .16, -HN + .08);
  mesh(attrs(new THREE.BoxGeometry(L + .9, .22, .4), 9), wallMat, 0, Wh + .08, -HN - .1);
  for (const x of [-DOORX - 1.2, -DOORX + 1.2, DOORX - 1.2, DOORX + 1.2, -HN + 2.2, HN - 2.2]) mesh(attrs(new THREE.BoxGeometry(.36, Wh, .2), 9), wallMat, x, Wh / 2, -HN + .05);
  for (let z = -HN + 2.4; z < HN - .5; z += 3) mesh(attrs(new THREE.BoxGeometry(.2, Wh, .36), 9), wallMat, -HN + .05, Wh / 2, z);
  for (const x of [-DOORX, DOORX]) { mesh(attrs(new THREE.BoxGeometry(2.3, .16, .3), 9), wallMat, x, 2.42, -HN + .05); mesh(attrs(new THREE.BoxGeometry(.5, .5, .2), 9), wallMat, x, 2.75, -HN + .07).rotation.z = Math.PI / 4; }
}
// Halcyon rises behind the walls: pale houses and Cantor towers, a lamp in a window now and then,
// and far off the old signal tower where the Static keep a lamp, blinking teal
const cityMats = [[.5, .49, .46], [.42, .41, .4], [.34, .34, .35]].map(t => surfMat(envU(), t)), roofMat = surfMat(envU(), [.2, .17, .3]);
const skyline = new THREE.Group(); scene.add(skyline);
{
  let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const house = (x, z, w, d, h, tier) => {
    const m = cityMats[tier], b = new THREE.Mesh(attrs(new THREE.BoxGeometry(w, h, d), 16), m); b.position.set(x, h / 2 - .2, z); b.renderOrder = -3; skyline.add(b);
    const k = r(); if (k < .3) { const dm = new THREE.Mesh(attrs(new THREE.SphereGeometry(Math.min(w, d) * .42, 16, 10, 0, 6.283, 0, 1.57), 13), cityMats[0]); dm.position.set(x, h - .2, z); skyline.add(dm); }
    else if (k < .55) { const rf = new THREE.Mesh(attrs(new THREE.ConeGeometry(Math.min(w, d) * .75, 1.6, 4), 9), roofMat); rf.position.set(x, h + .6, z); rf.rotation.y = Math.PI / 4; skyline.add(rf); }
  };
  for (let i = 0; i < 30; i++) { // behind the north wall, then behind the west wall
    const a = i < 15, t = (i % 15) / 15, along = -HN - 10 + t * (2 * HN + 14) + r() * 1.2, back = -HN - 1.6 - r() * 6, tier = back < -HN - 5 ? 2 : back < -HN - 3.3 ? 1 : 0, w = 1.6 + r() * 2.2, h = 4.5 + r() * 5 + (tier ? 2 : 0);
    if (a) house(along, back, w, 1.8 + r() * 2, h, tier); else house(back, along, 1.8 + r() * 2, w, h, tier);
  }
  for (let i = 0; i < 26; i++) { // the rest of the city, below and beyond the open sides: rooftops falling away into the haze
    const a = i < 13, t = (i % 13) / 13, along = -HN - 4 + t * (2 * HN + 18) + r() * 1.5, out = HN + 1.6 + r() * 7, w = 1.6 + r() * 2.6, h = 6 + r() * 4, top = -1.6 - r() * 2.2 - (out - HN) * .25;
    const b = new THREE.Mesh(attrs(new THREE.BoxGeometry(a ? w : 2.6, h, a ? 2.6 : w), 16), cityMats[1 + (i % 2)]); b.position.set(a ? along : out, top - h / 2, a ? out : along); b.renderOrder = -3; skyline.add(b);
    if (r() < .45) { const rf = new THREE.Mesh(attrs(new THREE.ConeGeometry(Math.min(w, 2.6) * .75, 1.4, 4), 9), roofMat); rf.position.set(b.position.x, top + .65, b.position.z); rf.rotation.y = Math.PI / 4; skyline.add(rf); }
  }
  for (const [x, z, h] of [[-HN - 6, -HN - 3, 14], [-HN - 3, -HN - 9, 16], [3, -HN - 7, 12]]) { // the Cantors' towers
    const t = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.9, 1.1, h, 16), 16), cityMats[1]); t.position.set(x, h / 2, z); skyline.add(t);
    const sp = new THREE.Mesh(attrs(new THREE.ConeGeometry(1.2, 3, 16), 9), roofMat); sp.position.set(x, h + 1.5, z); skyline.add(sp);
  }
  const tw = new THREE.Group(); tw.position.set(-HN - 11, 0, -HN - 13); skyline.add(tw); // the signal tower
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(attrs(new THREE.BoxGeometry(.12, 22, .12), 5), cityMats[2]); l.position.set(sx * .7, 11, sz * .7); l.rotation.set(sz * .03, 0, -sx * .03); tw.add(l); }
  for (let y = 2; y < 22; y += 2) { const ring = new THREE.Mesh(attrs(new THREE.BoxGeometry(1.5 - y * .02, .08, 1.5 - y * .02), 5), cityMats[2]); ring.position.y = y; tw.add(ring); }
  var towerLight = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), basic(0x3fd6c8, 1, true)); towerLight.position.set(0, 22.4, 0); tw.add(towerLight);
  var towerHalo = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), basic(0x3fd6c8, .2, true)); towerHalo.position.copy(towerLight.position); tw.add(towerHalo);
}
// two doors in the north wall; each promises what waits beyond it
const REWARD = {
  gift: { label: 'GIFT', col: '#3fd6c8', path: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z' },
  tones: { label: 'GLINTS', col: '#e6e0c8', path: 'M2 12h3l2.5-7 4.5 14 3.5-10 2 3H22' },
  mend: { label: 'MEND', col: '#ff9a7a', path: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z' },
  scrap: { label: 'SCRAP', col: '#ffb347', path: 'M12 8.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1' },
  meet: { label: 'A FRIEND', col: '#c9a8ff', path: 'M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' },
  gate: { label: 'THE GATE', col: '#a24cff', path: 'M5 21V9a7 7 0 0 1 14 0v12M9 21v-8M12 21v-9M15 21v-8' },
  warden: { label: 'A WARDEN', col: '#e6e0c8', path: 'M6 10a6 6 0 0 1 12 0v4l-2 2v3H8v-3l-2-2zM9.5 11.5h.5M14 11.5h.5M10.5 19v-2M13.5 19v-2' },
  guard: { label: 'A CANTOR', col: '#a24cff', path: 'M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10.5 21.5h3M12 5V3' },
  rest: { label: 'A LAMP', col: '#ffb060', path: 'M9 3h6M10 3v2h4V3M8 7h8l1 10H7zM12 10v4M6 20h12M10 17v3M14 17v3' },
  spire: { label: 'THE SPIRE', col: '#c9a8ff', path: 'M12 2l3 7v12H9V9zM6 21h12M12 13v4' }
};
const iconTex = {};
function rewardTex(k) {
  if (iconTex[k]) return iconTex[k]; const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d'), R = REWARD[k];
  g.fillStyle = 'rgba(7,8,6,.75)'; g.beginPath(); g.arc(64, 60, 52, 0, 6.283); g.fill(); g.strokeStyle = R.col; g.lineWidth = 4; g.stroke();
  g.save(); g.translate(28, 24); g.scale(3, 3); g.lineWidth = 1.6; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = R.col; g.stroke(new Path2D(R.path)); g.restore();
  g.fillStyle = R.col; g.font = '900 22px "Big Shoulders Display", Impact, sans-serif'; g.textAlign = 'center'; g.fillText(R.label, 64, 148);
  return iconTex[k] = new THREE.CanvasTexture(c);
}
const DOORS = [-DOORX, DOORX].map(x => {
  const seal = mesh(new THREE.PlaneGeometry(2, 2.4), basic(0x7a3cff, .6, true), x, 1.2, -HN - .02, scene, 1);
  const light = mesh(new THREE.PlaneGeometry(2, 3), basic(0x3fd6c8, .22, true), x, .02, -HN + 1.4, scene, 1); light.rotation.x = -Math.PI / 2;
  const icon = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); icon.scale.set(1.1, 1.375, 1); icon.position.set(x, 3.9, -HN); icon.renderOrder = 5; scene.add(icon);
  return { x, seal, light, icon, reward: null };
});
let roomG = null, room = null, nextReward = 'gift', tut = null;
// the Static's camp, out on the Saltreach: a place to walk around between runs
const CAMPW = buildCamp({ surfMat, envU, attrs, basic }, CAMP); scene.add(CAMPW.g); const fire = CAMPW.fire; campProj();

/* ---------- effects: telegraphs, rings, shots, particles ---------- */
let fx = []; // short-lived effects: {o, t, max, upd(o, u)}
function addFx(o, max, upd) { scene.add(o); fx.push({ o, t: 0, max, upd }); upd(o, 0); }
function fxFrame(dt) { for (const f of fx) { f.t += dt; f.upd(f.o, Math.min(1, f.t / f.max)); } fx = fx.filter(f => { if (f.t >= f.max) { scene.remove(f.o); return false; } return true; }); }
// the swing: a crescent of torchlight along the strike's path, tilted one way, then the other
const arcGeo = [new THREE.RingGeometry(.75, 1.7, 28, 1, -Math.PI / 2 - 1.15, 2.3), new THREE.RingGeometry(.7, 2.05, 36, 1, -Math.PI / 2 - 1.55, 3.1)];
function arcFx(x, z, yaw, n, tiltOver, rev) {
  // the swing's smear: light that sweeps across the arc in the direction of the blow, brightest at the rim and the leading edge
  const big = n === 2, G0 = arcGeo[big ? 1 : 0], P = G0.parameters, dir = (n === 1) !== !!rev ? -1 : 1;
  const mat = new THREE.ShaderMaterial({ uniforms: { uU: { value: 0 }, uA: { value: 1 }, uS: { value: P.thetaStart }, uL: { value: P.thetaLength }, uD: { value: dir }, uR: { value: [P.innerRadius, P.outerRadius] }, uCol: { value: new THREE.Color(...(big ? [.75, 1, .95] : [.4, 1, .9])) } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uU, uA, uS, uL, uD; uniform vec2 uR; uniform vec3 uCol; varying vec2 vP;
      void main(){ float t = (atan(vP.y, vP.x) - uS) / uL; if (uD < 0.) t = 1. - t; float r = (length(vP) - uR.x) / (uR.y - uR.x);
        float h = uU * 1.35, b = h - t; if (b < 0.) discard;
        float k = exp(-b * 3.2) * smoothstep(0., .04, b) * pow(r, 1.4) * smoothstep(1., .9, r) * smoothstep(0., .08, t) * smoothstep(1., .9, t) * uA;
        gl_FragColor = vec4(uCol * k * 1.15 + vec3(k * k * .45), 1.); }` });
  const g = new THREE.Group(), tilt = new THREE.Group(), m = new THREE.Mesh(G0, mat);
  g.position.set(x, big ? .45 : 1, z); g.rotation.y = yaw; tilt.rotation.z = tiltOver != null ? tiltOver : big ? 0 : n ? -.38 : .38; m.rotation.x = -Math.PI / 2; m.renderOrder = 3; tilt.add(m); g.add(tilt);
  addFx(g, big ? .26 : .2, (o, u) => { mat.uniforms.uU.value = u; mat.uniforms.uA.value = (1 - u * u) * O.fx; o.scale.setScalar(1 + u * .12); });
}
// a white star where a blow lands; bigger, and bone-gold, on a crit
const starTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32); g.fillStyle = '#fff';
  g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 6 : i % 4 ? 18 : 31, a = i / 16 * 6.283; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); return new THREE.CanvasTexture(c); })();
function starFx(x, y, z, big, col = 0xffffff) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, color: col, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); sp.position.set(x, y, z); sp.renderOrder = 6;
  const r0 = Math.random() * 6; addFx(sp, big ? .16 : .1, (o, u) => { o.scale.setScalar((big ? 1.25 : .7) * (.4 + u * .9)); o.material.rotation = r0 + u; o.material.opacity = .8 * (1 - u) * Math.min(1, O.fx); });
}
// cracks in the floor where a slam lands
const crackTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { let x = 64, y = 64, a = i / 9 * 6.283 + Math.random() * .5; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (Math.random() - .5) * .9; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); g.lineWidth = Math.max(.6, 3 - k * .5); } g.stroke(); }
  return new THREE.CanvasTexture(c); })();
function crackFx(x, z, r = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, Math.random() * 6.3); m.position.set(x, .025, z); m.renderOrder = 0;
  addFx(m, 3, (o, u) => { o.material.opacity = u < .8 ? .8 : .8 * (1 - (u - .8) / .2); });
}
// porcelain shards: real pieces that fly, bounce, settle, and fade
const shardGeo = attrs(new THREE.TetrahedronGeometry(.06), 13); let shardMat = null, shardL = [];
function shards(x, y, z, n, sp = 3) {
  if (!shardMat) shardMat = surfMat(envU(), [.86, .84, .79]);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(shardGeo, shardMat); m.position.set(x, y, z); m.scale.setScalar(.6 + Math.random() * 1.2); scene.add(m);
    const a = Math.random() * 6.283, s = rnd(.3, 1) * sp; shardL.push({ m, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rnd(1, 4), sp: rnd(-12, 12), t: 3.5 + Math.random() });
  }
  while (shardL.length > 120) scene.remove(shardL.shift().m);
}
function shardFrame(dt) {
  for (const p of shardL) {
    const m = p.m; p.t -= dt; p.vy -= 12 * dt; m.position.x += p.vx * dt; m.position.y += p.vy * dt; m.position.z += p.vz * dt;
    if (m.position.y < .03) { m.position.y = .03; p.vy *= -.3; p.vx *= .55; p.vz *= .55; p.sp *= .5; } m.rotation.x += p.sp * dt; m.rotation.z += p.sp * .7 * dt;
    if (p.t < .5) m.scale.multiplyScalar(Math.max(0, 1 - dt * 6));
  }
  shardL = shardL.filter(p => { if (p.t <= 0) { scene.remove(p.m); return false; } return true; });
}
// a body that's been hit leans away from the blow and squashes, on top of whatever it's animating
function react(e, dt) {
  const g = e.a.group; if (!g) return; g.rotation.order = 'ZXY';
  e.hitT = Math.max(0, (e.hitT || 0) - dt); const k = e.hitT / .24, heavy = e.t === 'b' || e.cant, lean = k * k * (heavy ? .16 : .45) * (e.hitBig ? 1.5 : 1);
  g.rotation.x = Math.cos(e.hitA || 0) * lean; g.rotation.z = -Math.sin(e.hitA || 0) * lean;
  const sq = Math.sin(k * Math.PI) * (heavy ? .07 : .15), sc = e.sc || 1; g.scale.set((1 + sq) * sc, (1 - sq) * sc, (1 + sq) * sc);
}
const ringGeo = new THREE.RingGeometry(.955, 1, 64), discGeo = new THREE.CircleGeometry(1, 40), orbGeo = new THREE.SphereGeometry(.13, 10, 8), haloGeo = new THREE.SphereGeometry(.26, 10, 8);
function flat(geo, mat, x, z, r) { const m = mesh(geo, mat, x, .03, z, scene, 1); m.rotation.x = -Math.PI / 2; m.scale.setScalar(r); return m; }
// Particles come in three kinds, each drawn its own way:
//   glow  (sparks, embers, teal fire): a soft disc with a hot core, added to the light, shrinking as it dies
//   chip  (porcelain): a small tumbling shard with a lit face and a dark one
//   puff  (dust, ink): a soft cloud that spreads and thins away
// Sizes are in metres, so they keep their scale as the camera zooms.
const PMAX = 700, PU = { uPx: { value: 100 } };
const PV = `attribute vec4 aD; attribute vec3 color; varying vec3 vC; varying vec4 vD; uniform float uPx;
void main(){ vC=color; vD=aD; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=max(1.5,aD.y*uPx); }`;
const PF = `varying vec3 vC; varying vec4 vD;
void main(){ vec2 q=gl_PointCoord-.5; float k=vD.z, a=vD.x;
 if(k<.5){ float d=length(q)*2.; float core=exp(-d*d*9.), halo=exp(-d*d*3.2)*(1.-d); if(d>1.) discard;
  gl_FragColor=vec4((vC*halo*1.1+mix(vC,vec3(1.),.55)*core*1.3)*a,1.); }
 else if(k<1.5){ float c=cos(vD.w), s=sin(vD.w); vec2 r=vec2(c*q.x-s*q.y, s*q.x+c*q.y);
  float e=abs(r.x)*2.4+abs(r.y)*1.15; if(e>.5) discard; float face=r.x>0.?1.08:.62;
  gl_FragColor=vec4(vC*face*(.9+.25*smoothstep(.5,.2,e)),a*smoothstep(.5,.42,e)); }
 else { float d=length(q)*2.; if(d>1.) discard; float m=exp(-d*d*4.5)*(1.-d*d); gl_FragColor=vec4(vC,a*m); }
}`;
function pLayer(add) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(PMAX * 3), col = new Float32Array(PMAX * 3), dat = new Float32Array(PMAX * 4);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aD', new THREE.BufferAttribute(dat, 4));
  const m = new THREE.ShaderMaterial({ uniforms: PU, vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = add ? 3 : 2; scene.add(o); return { g, pos, col, dat, n: 0 };
}
const PL = [pLayer(true), pLayer(false)];
const pKind = p => { const c = p.c, l = c[0] * .3 + c[1] * .59 + c[2] * .11, sat = Math.max(...c) - Math.min(...c);
  if (p.ember || sat > .2 || l > .9) return 0; if (c === C_INK) return 1; return 2; };
let parts = [];
const C_RED = [.55, .3, .95], C_YEL = [.25, .85, .78], C_INK = [.86, .85, .82], C_DUST = [.62, .61, .58]; // violet, signal teal, porcelain shards, dust
const C_TEAL = [.5, .95, .9]; // the Sparkwire
function burst(x, y, z, n, col, sp = 3, up = 3, life = .6) {
  for (let i = 0; i < n && parts.length < PMAX; i++) { const a = Math.random() * 6.28, s = rnd(.3, 1) * sp; parts.push({ x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rnd(.2, 1) * up, t: life * rnd(.6, 1), c: col }); }
}

/* ---------- sound: the soundtrack through a mix that follows the game ---------- */
const LAYERS = {
  encore: { n: 'Two Echoes', layer: 'echo', d: 'Your two echoes step out of your past and repeat every strike you make, from where they stand. 8 seconds.', cd: 14, cost: 0 },
  slip: { n: 'Slip', layer: 'identity', d: 'Ode drops the coat, and the name with it. For 3 seconds nothing can find or touch you, you move faster, and your next strike hits three times as hard.', cd: 11, cost: 50 },
  shade: { n: 'Shadow Walk', layer: 'shadow', d: 'Sink into your own shadow and move under the floor, untouchable, for 2 seconds. Rising knocks back and hurts everything near you.', cd: 10, cost: 80 },
  glaze: { n: 'Glaze Turn', layer: 'control', d: "Turn the Cantors' own control on the Stilled. Everything near you is seized for 3 seconds and takes 50% more damage. It glazes your hands a little: 6 HP.", cd: 13, req: () => save.wins >= 1, how: "Break Orsolo's gate" }
};
const curLayer = () => LAYERS[save.layer] && save.layers.includes(save.layer) ? save.layer : 'encore';
const A = createAudio(O), S = A.sfx;
const BAND = 'The Static';
const SONGS = {
  camp: { title: 'Salt Reach', file: 'music/salt-reach.mp3', where: "The title, and the Static's fire on the Saltreach" },
  run: { title: 'Stalking Silence', file: 'music/stalking-silence.mp3', where: 'The districts of Halcyon: every room with foes in it, never the gate', loopEnd: 111.42, loopTo: 57.75 },
  // inside Halcyon the districts and fights have instrumentals; the lamp songs (below) can turn up anywhere.
  // Each district has its own: Stalking Silence for the Market and the Bellyard, Submerged Minor Key for the Hushed Stair
  // and the Listening Halls, Concrete Labyrinth for the inner city. Every big fight has its own too. peak: where the song
  // jumps to, under a filter sweep, when the fight passes half health
  sub: { title: 'Submerged Minor Key', file: 'music/submerged-minor-key.mp3', where: 'The Hushed Stair and the Listening Halls', loopEnd: 192, loopTo: 20 },
  conc: { title: 'Concrete Labyrinth', file: 'music/concrete-labyrinth.mp3', where: 'The inner city: the Glazeworks, the Honoured Garden, the Seven Seats', loopEnd: 149, loopTo: 20 },
  warden: { title: 'Danger Just Outside', file: 'music/danger-just-outside.mp3', where: 'Behind the skull doors: the Wardens', loopEnd: 156, loopTo: 16, peak: 80 },
  cantor: { title: 'Machine Combat', file: 'music/machine-combat.mp3', where: 'The Cantors of the districts: Vell and Mereth', loopEnd: 152, loopTo: 32, peak: 100 },
  boss: { title: 'Fragments of a Broken Loop', file: 'music/fragments-of-a-broken-loop.mp3', where: "Orsolo's gate", loopEnd: 160, loopTo: 32, peak: 100 },
  final: { title: 'Final Dungeon Loop', file: 'music/final-dungeon-loop.mp3', where: 'The Spire: Hollis', loopEnd: 140, loopTo: 16, peak: 100 },
  porc: { title: 'Porcelain', file: 'music/porcelain.mp3', where: 'When the gate breaks, and on the radio at camp', loopEnd: 166, loopTo: 78 },
  hums: { title: 'Everybody Hums', file: 'music/everybody-hums.mp3', where: 'Only on the radio at camp', loopEnd: 154, loopTo: 6 },
  // the lamp songs: they wander. Any visit to camp, or any district, may get one in place of its usual track
  lamp: { title: 'Lamplight Carry Me', file: 'music/lamplight-carry-me.mp3', where: 'Anywhere: the camp, or any district of Halcyon', loopEnd: 167, loopTo: 4 },
  keep: { title: 'Keep My Lamp Lit', file: 'music/keep-my-lamp-lit.mp3', where: 'Anywhere: the camp, or any district of Halcyon', loopEnd: 224, loopTo: 4 }
};
const ROAM = ['lamp', 'keep']; // songs that can turn up at camp or in any district
let campPick = 'camp'; // the title is always Salt Reach; each later stay at camp rolls again
const roll = def => Math.random() < .45 ? ROAM[Math.random() * ROAM.length | 0] : def;
A.music.load(SONGS);
// The songs sit beside the page in music/. Where a copy of the game can't carry them, the player adds the mp3s once from their own files;
// they're kept in this browser (IndexedDB) and played from there. Matched to a song by file name: "Porcelain.mp3", "porcelain (1).mp3" and so on.
const songDB = () => new Promise((res, rej) => { try { const r = indexedDB.open('unquiet-songs', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
const songsKept = new Set(); let songsHere = null; // songsHere: do the page's own music files load?
function songKey(name) {
  const slug = s => s.toLowerCase().replace(/\.[a-z0-9]{2,4}$/, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const n = slug(name); let best = null, bl = 0;
  for (const k in SONGS) for (const b of [slug(SONGS[k].file.split('/').pop()), slug(SONGS[k].title)]) if (b.length > bl && (n === b || n.includes(b))) { best = k; bl = b.length; }
  return best;
}
async function keepSongs(files) {
  let n = 0; const db = await songDB().catch(() => null);
  for (const f of files) { const k = songKey(f.name); if (!k) continue; A.music.setSrc(k, URL.createObjectURL(f)); songsKept.add(k); n++;
    if (db) await new Promise(res => { try { const tx = db.transaction('songs', 'readwrite'); tx.objectStore('songs').put(f, k); tx.oncomplete = tx.onerror = tx.onabort = () => res(); } catch (e) { res(); } }); }
  songsUI(); return n;
}
async function restoreSongs() {
  const db = await songDB().catch(() => null); if (!db) return;
  await new Promise(res => { try { const tx = db.transaction('songs'), os = tx.objectStore('songs'), rq = os.openCursor();
    rq.onsuccess = () => { const c = rq.result; if (!c) return res(); if (A.music.has(c.key)) { A.music.setSrc(c.key, URL.createObjectURL(c.value)); songsKept.add(c.key); } c.continue(); }; rq.onerror = () => res(); } catch (e) { res(); } });
  songsUI();
}
function songsUI() {
  const all = Object.keys(SONGS).length, have = songsHere ? all : songsKept.size, b = $('tSongs'), nt = $('oSongsN');
  if (b) b.classList.toggle('hidden', songsHere !== false || songsKept.size >= all);
  if (nt) nt.textContent = songsHere ? 'Every song is here with the game.' : songsHere === false ? `${have} of ${all} songs added. This copy of the game can't carry the music files: pick the mp3s from your phone or computer (all at once is fine) and they stay in this browser.` : '';
}
function pickSongs() { const i = $('songFiles'); i.value = ''; i.click(); }
$('songFiles').onchange = async e => { const fs = [...e.target.files]; if (!fs.length) return; const n = await keepSongs(fs); stamp(n ? `${n} song${n > 1 ? 's' : ''} added` : 'No song names matched'); };
fetch(SONGS.camp.file, { method: 'HEAD' }).then(r => { songsHere = r.ok && !/text\/html/.test(r.headers.get('content-type') || ''); }, () => { songsHere = false; }).finally(() => { if (songsHere) songsUI(); else restoreSongs(); });
let radio = null, audioOn = false; // radio: a song picked from the soundtrack menu, or 'off'
// browsers only allow sound after a click or key press, and only from inside that event: ask on every one until it plays
const unlock = () => { audioOn = true; if (A.blocked()) A.unlock(); };
addEventListener('pointerdown', unlock, true); addEventListener('keydown', unlock, true); addEventListener('touchend', unlock, true);
const atCamp = () => state === 'hub' || state === 'load' || state === 'title';
function musicKey() {
  if (radio && (atCamp() || state === 'won')) return radio === 'off' ? null : radio;
  if (state === 'won') return 'porc';
  if (atCamp() || !run) { if (!campPick) campPick = roll('camp'); return campPick; }
  const S0 = spec(); if (S0.final) return 'final'; if (S0.boss) return 'boss'; if (run.ch === 'guardian') return 'cantor'; if (run.ch === 'warden') return 'warden';
  const def = S0.d === 2 || S0.d === 4 ? 'sub' : S0.d >= 6 ? 'conc' : 'run';
  run.mus = run.mus || {}; if (!run.mus[S0.d]) run.mus[S0.d] = roll(def); // one song per district, picked as you arrive
  return run.mus[S0.d];
}
function mood() {
  const scr = curScreen(), menu = paused || state === 'boon' || (!!scr && !['hub', 'dead', 'win', 'title'].includes(scr));
  return { key: musicKey(), fight: state === 'play' ? ents.filter(e => !e.dying).length + tele.length : 1, menu, talk: !!talk,
    low: state === 'play' && pl && pl.hp > 0 && pl.hp < pl.maxhp * .25, dying: state === 'dead', boss2: !!(boss && !boss.dying && boss.hp < boss.maxhp * .5) };
}
function nowPlaying(k) {
  const T = SONGS[k]; if (!T) return; const el = $('np'); el.innerHTML = `<i>♪</i><span><b>${T.title}</b>${BAND}</span>`;
  el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); if (curScreen() === 'tracks') renderTracks();
}
const rum = (ms, s, w) => pad.rumble(ms, s, w); // pad.strength carries the vibration setting

/* ---------- save ---------- */

/* ---------- characters ---------- */
const BUILT = {};
const ED = {
  f: { name: 'Stilled', hp: 34, spd: 2.2, r: .38, dmg: 10, ember: 1 },
  v: { name: 'Lantern Moth', hp: 22, spd: 2.7, r: .35, dmg: 8, ember: 2 },
  g: { name: 'Glazer', hp: 30, spd: 1.9, r: .38, dmg: 8, ember: 2 },
  r: { name: 'Penitent', hp: 20, spd: 3.5, r: .34, dmg: 9, ember: 1 },
  x: { name: 'String anchor', hp: 30, spd: 0, r: .5, dmg: 0, ember: 0 },
  n: { name: 'Snuffer', hp: 30, spd: 2, r: .38, dmg: 5, ember: 3 },
  w: { name: 'Kite', hp: 24, spd: 3, r: .42, dmg: 9, ember: 2 },
  y: { name: 'Wirebinder', hp: 40, spd: 2, r: .38, dmg: 7, ember: 3 },
  o: { name: 'Your echo', hp: 150, spd: 3.3, r: .4, dmg: 11, ember: 0 },
  h: { name: 'Hollis', hp: 720, spd: 2, r: .62, dmg: 13, ember: 120 },
  b: { name: 'Bellwarden', hp: 100, spd: 1.5, r: .55, dmg: 18, ember: 4 },
  k: { name: 'Cantor Orsolo', hp: 760, spd: 2, r: .6, dmg: 14, ember: 60 },
  e: { name: 'Cantor Vell', hp: 560, spd: 2.2, r: .6, dmg: 13, ember: 40 },
  c: { name: 'Cantor Corra', hp: 600, spd: 1.8, r: .62, dmg: 13, ember: 45 },
  a: { name: 'Cantor Aurel', hp: 580, spd: 2.1, r: .6, dmg: 15, ember: 40 },
  i: { name: 'Cantor Ismay', hp: 640, spd: 1.7, r: .55, dmg: 14, ember: 50 },
  m: { name: 'Cantor Mereth', hp: 540, spd: 2, r: .6, dmg: 12, ember: 50 }
};
function flashInit(a) { a.fm = [a.mesh.body.material, a.mesh.head.material].map(m => ({ m, base: m.uniforms.uTint.value.clone() })); a.flash = 0; a.flashCol = [1, 1, 1]; }
function flashUpd(a, dt) {
  if (!a.fm) return; a.flash = Math.max(0, a.flash - dt * 6); const k = a.flash, c = a.flashCol;
  for (const f of a.fm) f.m.uniforms.uTint.value.setRGB(f.base.r * (1 + k * (c[0] * 3 - 1)), f.base.g * (1 + k * (c[1] * 3 - 1)), f.base.b * (1 + k * (c[2] * 3 - 1)));
}
function dropTm(e) { if (e.tm) { scene.remove(e.tm); e.tm.material.dispose(); if (e.tm.userData.own) e.tm.userData.own.dispose(); e.tm = null; } }
// a string anchor: when Hollis rises out of reach he hangs from three of these. Break them and he falls.
class Anchor {
  constructor() {
    const g = this.group = new THREE.Group(), mat = surfMat(envU(), [.62, .45, .95]); this.mat = mat;
    const stake = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.07, .1, 1.6, 8), 11), surfMat(envU(), [.2, .2, .22])); stake.position.y = .8; g.add(stake);
    this.cr = new THREE.Mesh(attrs(new THREE.OctahedronGeometry(.42, 0), 13), mat); this.cr.scale.set(1, 1.7, 1); this.cr.position.y = 1.7; g.add(this.cr);
    this.gl = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 8), basic(0xb27bff, .2, true)); this.gl.position.y = 1.7; g.add(this.gl);
    scene.add(g); this.shadowMesh = flat(discGeo, basic(0x000000, .35), 0, 0, .5);
    this.x = 0; this.z = 0; this.yaw = 0; this.vx = 0; this.vz = 0; this.t = Math.random() * 9; this.seize = 0;
    this.fm = [{ m: mat, base: mat.uniforms.uTint.value.clone() }]; this.flash = 0; this.flashCol = [1, 1, 1];
  }
  update(dt) { this.t += dt; this.cr.rotation.y += dt * 1.5; this.cr.position.y = 1.7 + Math.sin(this.t * 2) * .08; this.gl.material.opacity = .15 + .1 * Math.sin(this.t * 5); this.group.position.set(this.x, -(this.sink || 0), this.z); this.shadowMesh.position.set(this.x, .025, this.z); }
}
// Characters are skinned meshes that three.js can't cull for itself, so every one used to be drawn every frame, on screen or not:
// the camp cast during a whole run, the enemies off the edge. Each frame, anyone outside the camera's view moves to a layer it doesn't draw.
const ACTORS = new Set(), _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sp = new THREE.Sphere();
function cullActors() {
  cam.updateMatrixWorld(); _pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
  for (const a of ACTORS) { const p = a.group.position, H = (a.def && a.def.H) || 1.8; _sp.center.set(p.x, p.y + H * .55, p.z); _sp.radius = H * 1.3;
    const on = _fr.intersectsSphere(_sp); if (on !== a._on) { a._on = on; a.group.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) o.layers.set(on ? 0 : 1); }); } }
}
function removeActor(a) { ACTORS.delete(a); scene.remove(a.group); if (a.trail) scene.remove(a.trail.m); if (a.echo) a.echo.forEach(e => scene.remove(e.g)); if (a.shadowMesh) scene.remove(a.shadowMesh); if (a.gz) scene.remove(a.gz); }

// Lantern moths: pale, soft and drawn to Ode's light. They spit violet hush.
// Their wings: powdery and a little see-through, veined from the root, with a violet eyespot and a dark margin
const mothWing = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 vU;
    void main(){ vec2 p = vU; float r = length(p), a = atan(p.y, p.x);
      vec3 c = mix(vec3(.78, .75, .68), vec3(.6, .56, .5), smoothstep(.1, .9, r));
      c *= 1. - .35 * smoothstep(.03, 0., abs(sin(a * 7.) * r)) * smoothstep(.08, .25, r);   // veins fanning from the root
      float eye = length(p - vec2(.6, .08)); c = mix(c, vec3(.42, .2, .7), smoothstep(.12, .09, eye)); c = mix(c, vec3(.08, .05, .12), smoothstep(.06, .04, eye)); c = mix(c, vec3(.95), smoothstep(.022, .01, eye));
      c = mix(c, vec3(.25, .22, .22), smoothstep(.7, .9, r) * .7);   // the dusky margin
      float al = .9 - smoothstep(.75, 1.05, r) * .5;
      gl_FragColor = vec4(c, al); }` });
class Moth {
  constructor() {
    const g = this.group = new THREE.Group(), mat = surfMat(envU(), [.62, .6, .55]); this.mat = mat;
    const body = new THREE.Mesh(attrs(new THREE.SphereGeometry(1, 14, 10), 2), mat); body.scale.set(.16, .15, .34); g.add(body);
    const head = new THREE.Mesh(attrs(new THREE.SphereGeometry(1, 10, 8), 2), mat); head.scale.set(.1, .1, .13); head.position.set(0, .1, .36); g.add(head);
    const beak = new THREE.Mesh(attrs(new THREE.ConeGeometry(.04, .16, 6), 2, [3, 2.6, 2]), mat); beak.rotation.x = Math.PI / 2; beak.position.set(0, .07, .5); g.add(beak);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 4), new THREE.MeshBasicMaterial({ color: 0xa24cff })); eye.position.set(.06, .13, .44); g.add(eye); const e2 = eye.clone(); e2.position.x = -.06; g.add(e2);
    // a lantern moth: feathered antennae, a pale ruff behind the head, and the lantern itself, an amber glow at the tail
    for (const sd of [-1, 1]) { const an = new THREE.Mesh(new THREE.ConeGeometry(.022, .26, 4), basic(0xb48cff, .9, true)); an.position.set(sd * .07, .2, .44); an.rotation.set(.9, 0, -sd * .5); g.add(an); }
    const ruff = new THREE.Mesh(attrs(new THREE.TorusGeometry(.11, .045, 6, 12), 2), mat); ruff.position.set(0, .07, .26); g.add(ruff);
    const lan = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), basic(0xffb060, .95, true)); lan.position.set(0, 0, -.36); g.add(lan); const lh = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), basic(0xff9a40, .14, true)); lh.position.copy(lan.position); g.add(lh); this.lan = lan;
    const sh = new THREE.Shape(); sh.moveTo(0, -.3); sh.quadraticCurveTo(.7, -.55, .85, -.1); sh.quadraticCurveTo(1.0, .35, .55, .42); sh.quadraticCurveTo(.25, .45, 0, .2);
    const wg = new THREE.ShapeGeometry(sh, 16); wg.rotateX(-Math.PI / 2);
    const hs = new THREE.Shape(); hs.moveTo(0, -.05); hs.quadraticCurveTo(.5, -.2, .62, -.55); hs.quadraticCurveTo(.3, -.75, 0, -.35);
    const hg = new THREE.ShapeGeometry(hs, 12); hg.rotateX(-Math.PI / 2);
    this.wings = [1, -1].map(s => { const p = new THREE.Group(); p.position.set(s * .12, .04, 0); const w = new THREE.Mesh(wg, mothWing), h = new THREE.Mesh(hg, mothWing); w.scale.x = h.scale.x = s; h.position.y = -.01; w.renderOrder = h.renderOrder = 2; p.add(h, w); g.add(p); return p; });
    scene.add(g);
    this.shadowMesh = flat(discGeo, basic(0x000000, .38), 0, 0, .55); this.shadowMesh.scale.set(.75, .45, 1); this.shadowMesh.renderOrder = 0;
    this.x = 0; this.z = 0; this.yaw = 0; this.vx = 0; this.vz = 0; this.t = Math.random() * 9; this.seize = 0;
    this.fm = [{ m: mat, base: mat.uniforms.uTint.value.clone() }]; this.flash = 0; this.flashCol = [1, 1, 1];
  }
  update(dt) {
    this.x += this.vx * dt; this.z += this.vz * dt; this.t += dt;
    if (Math.hypot(this.vx, this.vz) > .1) this.yaw += wrapA(Math.atan2(this.vx, this.vz) - this.yaw) * Math.min(1, dt * 6);
    const fl = Math.sin(this.t * (this.wind ? 22 : 11)), y = 1.7 + Math.sin(this.t * 2.3) * .14 + (this.sink ? -this.sink : 0);
    this.wings[0].rotation.z = fl * .55; this.wings[1].rotation.z = -fl * .55; if (this.lan) this.lan.scale.setScalar(.85 + .3 * Math.abs(Math.sin(this.t * 5)));
    this.group.position.set(this.x, y, this.z); this.group.rotation.set(this.wind ? -.35 : .08, this.yaw, 0);
    const sx = this.x - G.uSun.value.x / G.uSun.value.y * y, sz = this.z - G.uSun.value.z / G.uSun.value.y * y;
    this.shadowMesh.position.set(sx, .025, sz); this.shadowMesh.rotation.z = -this.yaw;
  }
}

// a Kite: a pale carrion bird the Cantors look out through. Long fingered wings, a fan tail, violet eyes.
const kiteWingGeo = (() => { const h = new THREE.Shape(); h.moveTo(0, .2); h.quadraticCurveTo(.6, .34, 1.22, .14); h.lineTo(1.46, .03); h.lineTo(1.3, -.03); h.lineTo(1.43, -.1); h.lineTo(1.24, -.13);
  h.lineTo(1.33, -.2); h.lineTo(1.1, -.2); h.quadraticCurveTo(.62, -.32, 0, -.16); const g = new THREE.ShapeGeometry(h, 12); g.rotateX(Math.PI / 2); return attrs(g, 2); })();
const kiteTailGeo = (() => { const h = new THREE.Shape(); h.moveTo(-.05, 0); h.lineTo(.05, 0); h.lineTo(.2, -.36); h.quadraticCurveTo(0, -.44, -.2, -.36); const g = new THREE.ShapeGeometry(h, 8); g.rotateX(Math.PI / 2); return attrs(g, 2); })();
class Kite {
  constructor() {
    const g = this.group = new THREE.Group(), mat = surfMat(envU(), [.82, .8, .76]), wm = surfMat(envU(), [.5, .48, .5]); wm.side = THREE.DoubleSide; this.mat = mat;
    const body = new THREE.Mesh(attrs(new THREE.SphereGeometry(1, 14, 10), 2), mat); body.scale.set(.13, .12, .42); g.add(body);
    const head = new THREE.Mesh(attrs(new THREE.SphereGeometry(1, 10, 8), 2), mat); head.scale.set(.085, .085, .11); head.position.set(0, .07, .42); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(.03, .13, 6), basic(0x2a2530, 1)); beak.rotation.x = Math.PI / 2 + .35; beak.position.set(0, .04, .54); g.add(beak);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.022, 6, 4), new THREE.MeshBasicMaterial({ color: 0xb27bff })); eye.position.set(.055, .1, .47); g.add(eye); const e2 = eye.clone(); e2.position.x = -.055; g.add(e2);
    const tail = new THREE.Mesh(kiteTailGeo, wm); tail.position.set(0, .01, -.36); g.add(tail);
    // a crest of three violet fins, a mark on the breast, and two ribbons trailing off the tail
    for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.02, .1 - i * .02, 4), basic(0xb27bff, .9, true)); f.position.set(0, .16 - i * .01, .44 - i * .07); f.rotation.x = -.5; g.add(f); }
    const mk = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 5), basic(0xb27bff, .8, true)); mk.position.set(0, -.08, .2); g.add(mk);
    this.rib = [-1, 1].map(sd => { const r = new THREE.Mesh(new THREE.PlaneGeometry(.03, .6), new THREE.MeshBasicMaterial({ color: 0x8a5cff, transparent: true, opacity: .75, side: THREE.DoubleSide })); r.geometry.translate(0, -.3, 0); r.position.set(sd * .05, 0, -.62); r.rotation.x = -1.35; g.add(r); return r; });
    this.wings = [1, -1].map(s => { const p = new THREE.Group(); p.position.set(s * .1, .05, .06); const w = new THREE.Mesh(kiteWingGeo, wm); w.scale.x = s; p.add(w); g.add(p); return p; });
    scene.add(g);
    this.shadowMesh = flat(discGeo, basic(0x000000, .3), 0, 0, .55); this.shadowMesh.scale.set(1.4, .5, 1); this.shadowMesh.renderOrder = 0;
    this.x = 0; this.z = 0; this.y = 3.4; this.ty = 3.4; this.yaw = 0; this.vx = 0; this.vz = 0; this.t = Math.random() * 9; this.seize = 0; this.bank = 0; this.mode = '';
    this.fm = [{ m: mat, base: mat.uniforms.uTint.value.clone() }, { m: wm, base: wm.uniforms.uTint.value.clone() }]; this.flash = 0; this.flashCol = [1, 1, 1];
  }
  update(dt) {
    this.x += this.vx * dt; this.z += this.vz * dt; this.t += dt; this.y += (this.ty - this.y) * Math.min(1, dt * (this.mode === 'dive' ? 5 : 2.5));
    let turn = 0; if (Math.hypot(this.vx, this.vz) > .1) { turn = wrapA(Math.atan2(this.vx, this.vz) - this.yaw); this.yaw += turn * Math.min(1, dt * 5); }
    this.bank += (clamp(-turn * 1.2, -.7, .7) - this.bank) * Math.min(1, dt * 4);
    const flap = this.mode === 'freed' ? Math.sin(this.t * 16) * .8 : this.mode === 'down' ? Math.sin(this.t * 20) * .7 : this.mode === 'climb' ? Math.sin(this.t * 9) * .6 : Math.sin(this.t * 1.4) * .07 + Math.max(0, Math.sin(this.t * .5)) ** 8 * Math.sin(this.t * 8) * .5;
    const tuck = this.mode === 'dive' ? 1 : 0;
    for (const [i, s] of [[0, 1], [1, -1]]) { const w = this.wings[i]; w.rotation.z = s * (.1 + flap + tuck * .45); w.rotation.y = s * tuck * .7; }
    this.group.position.set(this.x, this.y, this.z); this.group.rotation.set(this.mode === 'dive' ? .35 : this.mode === 'climb' || this.mode === 'freed' ? -.3 : .04, this.yaw, this.bank, 'YXZ');
    const sx = this.x - G.uSun.value.x / G.uSun.value.y * this.y, sz = this.z - G.uSun.value.z / G.uSun.value.y * this.y;
    this.shadowMesh.position.set(sx, .025, sz); this.shadowMesh.rotation.z = -this.yaw; this.shadowMesh.material.opacity = .32 - Math.min(.2, this.y * .04);
  }
}

function spawnActor(key, def) {
  if (!BUILT[key] && (key === 'vell' || key === 'mereth' || key === 'corra' || key === 'ismay' || key === 'aurel' || key === 'hollis')) { needBuild(key); key = 'orsolo'; }
  const a = new Actor(BUILT[key], scene); ACTORS.add(a); const heavy = key === 'warden' || key === 'orsolo' || key === 'hollis' || key === 'vell' || key === 'mereth' || key === 'corra' || key === 'ismay' || key === 'aurel'; a.onHit = null; flashInit(a);
  // what each one carries: Ode's kit, the Cantors' regalia. Hollis's halo shows a dark disc for each Cantor Ode has silenced
  if (key === 'ode' || key === 'orsolo' || key === 'vell' || key === 'mereth' || key === 'corra' || key === 'ismay' || key === 'aurel') regalia(a, key);
  if (key === 'hollis') { const g = save.guards || {}; regalia(a, 'hollis', { lit: [1, save.wins ? 0 : 1, g.a ? 0 : 1, g.e ? 0 : 1, g.c ? 0 : 1, g.m ? 0 : 1, g.i ? 0 : 1] }); }
  // footfalls kick up salt dust; heavy bodies more of it
  a.onStep = (x, z, sp) => { if (state === 'play' || atCamp()) { burst(x, .03, z, heavy ? 3 : key === 'ode' ? 1 : sp > 3 ? 2 : 1, C_DUST, heavy ? 1 : key === 'ode' ? .4 : .55, .35, key === 'ode' ? .3 : .4); if (key === 'ode' && state !== 'title') S.step(sp < 3); else if (heavy && state === 'play') S.step(false); } };
  return a;
}

/* ---------- game state ---------- */
let drips = [];
let state = 'load', run = null, pl = null, pa = null, ents = [], shots = [], tele = [], rings = [], texts = [], door = false;
let waves = [], waveI = 0, waveT = 0, clearT = -1, winT = -1, banner = null, hitstop = 0, impactT = 0, boss = null, time = 0;
let camp = [], paused = false, hurtT = 0, wipeT = 0, comboN = 0, comboT = 0, hpLagV = 1, back = null;

const ICON = {
  'Signal Wire': '<path d="M4 20c4-4 0-8 4-12s8 0 12-4"/><circle cx="4" cy="20" r="1.5"/><circle cx="20" cy="4" r="1.5"/>',
  'Lamp Oil': '<path d="M12 3c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10z"/><path d="M12 17a2 2 0 0 1-2-2"/>',
  'Salt Boots': '<path d="M7 3v10l-3 4v3h15v-2l-6-2-2-3V3z"/><path d="M4 20h15"/>',
  'Static Step': '<path d="M3 12h7"/><path d="M3 7h4"/><path d="M3 17h4"/><path d="M13 4l-2 8h5l-3 8"/>',
  'Steady Flame': '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/><path d="M2 12h4M18 12h4"/>',
  'Patched Coat': '<path d="M8 3l4 3 4-3 4 4-3 3v11H7V10L4 7z"/><path d="M10 13h4v4h-4z"/>',
  'Bright Wick': '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l5-7"/><circle cx="12" cy="18" r="1.4"/>',
  'Echo Thief': '<circle cx="9" cy="8" r="3"/><path d="M4 20c0-4 2-7 5-7s5 3 5 7"/><path d="M16 5a3 3 0 0 1 0 6M18 13c2 1 3 4 3 7" stroke-dasharray="2 2"/>',
  'Live Coil': '<path d="M5 19l4-4"/><circle cx="13" cy="11" r="5"/><circle cx="13" cy="11" r="2"/><path d="M17 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>',
  'Calder\'s Fire': '<path d="M12 3c2 4 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/><path d="M5 21l14-3M5 18l14 3"/>'
};
const KIND = { 'Live Coil': 'spark', 'Signal Wire': 'body', 'Lamp Oil': 'strike', 'Salt Boots': 'move', 'Static Step': 'dash', 'Steady Flame': 'flare', 'Patched Coat': 'body', 'Bright Wick': 'strike', 'Echo Thief': 'echo', 'Calder\'s Fire': 'mend', Kindling: 'fire', Brand: 'fire', 'Wide Flare': 'flare', 'Mirror Plate': 'deflect', 'Arc Coil': 'spark', 'Courier\'s Pace': 'dash', 'Second Wind': 'body', 'Light Fingers': 'glints', 'Salt Skin': 'body', 'Antler Rush': 'dash', 'Frost Antler': 'strike', Wingbeat: 'vesper', 'Long Flight': 'vesper', 'Ash Breath': 'vesper', 'Kindled Heart': 'vesper' };
const GICON = { calder: ICON['Lamp Oil'], pell: ICON['Signal Wire'], sable: ICON['Static Step'], kesh: '<path d="M8 21v-6l-3-5M16 21v-6l3-5M5 10l-2-4M5 10l3-5M19 10l2-4M19 10l-3-5"/><circle cx="12" cy="14" r="4"/>', vesper: '<path d="M3 14c4-6 7-6 9-2 2-4 5-4 9 2-4-1-6 0-9 5-3-5-5-6-9-5z"/>' };
const icon = n => ICON[n] || (BOONS.find(b => b.n === n) ? GICON[BOONS.find(b => b.n === n).g] : '');
// gifts: each comes from one of the people at the camp. A bright one is half again as strong
const GIVERS = { calder: ['Calder', '#3fd6c8'], pell: ['Pell', '#ffb347'], sable: ['Sable', '#c9a8ff'], kesh: ['Kesh', '#e6e0c8'], vesper: ['Vesper', '#9ffcf2'] };
const BOONS = [
  { n: 'Lamp Oil', g: 'calder', d: '+25% damage.', f: m => pl.dmg *= 1 + .25 * m },
  { n: 'Steady Flame', g: 'calder', d: 'Flare recharges 30% faster.', f: m => pl.flareMax *= 1 - .3 * Math.min(m, 1.5) * .9 },
  { n: 'Bright Wick', g: 'calder', d: '+20% chance to land a double-damage strike.', f: m => pl.crit += .2 * m },
  { n: 'Calder\'s Fire', g: 'calder', d: 'Heal to full. The porcelain cracks off your hands.', f: () => pl.hp = pl.maxhp },
  { n: 'Kindling', g: 'calder', d: 'Strikes set the Stilled burning: 4 damage a second for 3 seconds.', f: m => pl.kindle += 4 * m },
  { n: 'Brand', g: 'calder', d: 'Finishers and dash strikes leave teal fire on the ground.', f: m => pl.brand += m },
  { n: 'Wide Flare', g: 'calder', d: 'Flare and Blaze reach 30% further.', f: m => pl.flareR *= 1 + .3 * m },
  { n: 'Signal Wire', g: 'pell', d: '+25 max HP and heal 25.', f: m => { pl.maxhp += Math.round(25 * m); pl.hp = Math.min(pl.maxhp, pl.hp + Math.round(25 * m)); } },
  { n: 'Patched Coat', g: 'pell', d: 'Take 15% less damage.', f: m => pl.dr = 1 - (1 - pl.dr) * (1 - .15 * m) },
  { n: 'Live Coil', g: 'pell', d: '+1 Sparkwire charge, and it crackles 40% harder.', f: m => { pl.spMax++; pl.spCh++; pl.spDmg *= 1 + .4 * m; } },
  { n: 'Mirror Plate', g: 'pell', d: 'Shots you turn back hit 150% harder.', f: m => pl.ward *= 1 + 1.5 * m },
  { n: 'Arc Coil', g: 'pell', d: 'Striking a stunned or seized foe arcs 8 damage to two more.', f: m => pl.arc += 8 * m },
  { n: 'Static Step', g: 'sable', d: '+1 dash charge.', f: () => { pl.dashMax++; pl.dashCh++; } },
  { n: 'Courier\'s Pace', g: 'sable', d: 'Dashes recharge 35% faster.', f: m => pl.dashCdMax *= 1 - .35 * Math.min(m, 1.4) * .9 },
  { n: 'Echo Thief', g: 'sable', d: 'Heal 3 HP each time an enemy falls silent.', f: m => pl.leech += Math.round(3 * m) },
  { n: 'Second Wind', g: 'sable', d: 'The first time you drop below 30% HP, heal 35.', f: m => pl.wind += Math.round(35 * m) },
  { n: 'Light Fingers', g: 'sable', d: '+50% glints from the fallen and from doors.', f: m => pl.emb *= 1 + .5 * m },
  { n: 'Salt Boots', g: 'kesh', d: '+15% movement speed.', f: m => pl.spd *= 1 + .15 * m },
  { n: 'Salt Skin', g: 'kesh', d: 'The first blow in every room glances off.', f: () => { pl.skin = true; pl.skinUp = true; } },
  { n: 'Antler Rush', g: 'kesh', d: 'Dash strikes hit 60% harder, and dashing through a foe hurts it.', f: m => { pl.lungeM *= 1 + .6 * m; pl.dashHit += 6 * m; } },
  { n: 'Frost Antler', g: 'kesh', d: 'Finishers chill: foes they hit are slowed for 2 seconds.', f: () => pl.chill = true },
  { n: 'Wingbeat', g: 'vesper', d: 'Vesper\'s gauge fills 40% faster.', f: m => pl.vgain *= 1 + .4 * m },
  { n: 'Long Flight', g: 'vesper', d: 'Vesper stays 50% longer.', f: m => pl.vdur *= 1 + .5 * m },
  { n: 'Ash Breath', g: 'vesper', d: 'Vesper\'s fire hits 25% harder and leaves the ground burning.', f: m => { pl.vburn = true; pl.vdmg *= 1 + .25 * m; } },
  { n: 'Kindled Heart', g: 'vesper', d: 'Start every room with Vesper\'s gauge a third full.', f: m => pl.vstart = Math.min(.9, pl.vstart + .33 * m) }
];
const spec = () => ROUTE[run.room] || {}, dk = () => { const s = spec(); return s.final ? 9 : s.boss ? 5 : s.d; }, dist0 = () => spec().final ? SPIRE : spec().boss ? GATE : DIST[spec().d], dname = () => dist0().name;

/* ---------- loading ---------- */
const buildT = window.__buildT = {};
// on a phone, or below high detail, everyone but Ode and the camp is sculpted a little coarser: half the triangles, twice as fast to build
const LITE = new Set(['stilled', 'warden', 'orsolo', 'hollis', 'vell', 'mereth', 'corra', 'ismay', 'aurel']);
const coarse = key => LITE.has(key) && (touch || O.q < 2) ? 1.32 : 1;
async function build(key, def, frac) { const t0 = performance.now(); BUILT[key] = await buildCharacter(def, m => { if (!frac) return; const el = $('msg'); if (el) el.textContent = m; }, coarse(key), { hull: key !== 'ode' && (touch || O.q < 2) ? (coarse(key) > 1 ? 2.2 : 2.6) : 0, shadowHull: key === 'ode' ? 2 : 0, head: touch || O.q < 2 ? (key === 'ode' ? 1.25 : LITE.has(key) ? 1.55 : 1.2) : 1 }); buildT[key] = Math.round(performance.now() - t0); if (frac) $('bar').firstChild.style.width = frac * 100 + '%'; }
// the bosses are built when a run is heading their way, not at boot, and only while the doors are open between rooms (never mid-fight)
const BOSS_DEF = () => ({ hollis: HOLLIS, vell: VELL, mereth: MERETH, corra: CORRA, ismay: ISMAY, aurel: AUREL });
const CANT_KEY = { e: 'vell', m: 'mereth', c: 'corra', i: 'ismay', a: 'aurel' };
const buildQ = []; let building = false, holdDoor = false;
function needBuild(key) { if (key && !BUILT[key] && !buildQ.includes(key)) buildQ.push(key); }
function pumpBuilds() {
  if (building || !ready || !buildQ.length) return;
  const calm = state === 'hub' || state === 'title' || state === 'boon' || (state === 'play' && (door || !run)); if (!calm) return;
  const key = buildQ.shift(); if (BUILT[key]) return; building = true;
  build(key, BOSS_DEF()[key]).catch(e => console.warn('build', key, e)).finally(() => { building = false; });
}
function bossesAhead() { // the Cantor of the district Ode is in, and Hollis once the gate is behind them
  if (!run) return; const s = spec(); if (s.d && GUARD[s.d]) needBuild(CANT_KEY[GUARD[s.d].t]);
  const nx = ROUTE[run.room + 1]; if (nx && nx.d && GUARD[nx.d]) needBuild(CANT_KEY[GUARD[nx.d].t]);
  if (s.boss || s.final || run.room >= ROUTE.findIndex(r => r && r.boss)) needBuild('hollis');
}
async function buildNow(key) { const i = buildQ.indexOf(key); if (i >= 0) buildQ.splice(i, 1); while (building) await new Promise(r => setTimeout(r, 50)); if (!BUILT[key]) { building = true; try { await build(key, BOSS_DEF()[key]); } finally { building = false; } } }
(async () => {
  try {
    Object.assign(ODE_LOOK, COATS[save.coat] || COATS.rust); ODE_LOOK.burns = burnsN(); await build('ode', CAST[0], .2); await build('calder', CAST[1], .4);
    pa = spawnActor('ode'); pa.hero = true; pa.autoGrip = true; pa.setWeapon(weapon()); const tb = spawnActor('calder'); camp = [tb];
    calder = tb; tb.autoGrip = true; tb.x = CAMP.x + HUB.calder[0]; tb.z = CAMP.z + HUB.calder[1]; tb.yaw = tb.baseYaw = HUB.calder[2]; pa.x = CAMP.x + HUB.spawn[0]; pa.z = CAMP.z + HUB.spawn[1]; pa.yaw = Math.PI;
    $('load').classList.add('hidden'); showTitle(); requestAnimationFrame(frame);
    await build('static', CAST[5], .6);
    const bd = spawnActor('static'); pell = bd; bd.autoGrip = true; bd.x = CAMP.x + HUB.pell[0]; bd.z = CAMP.z + HUB.pell[1]; bd.yaw = bd.baseYaw = HUB.pell[2]; camp.push(bd);
    keshC = keshMesh(); keshC.hx = CAMP.x + HUB.kesh[0]; keshC.hz = CAMP.z + HUB.kesh[1]; keshC.x = keshC.hx; keshC.z = keshC.hz; keshC.g.position.set(keshC.x, 0, keshC.z); scene.add(keshC.g);
    vesPerch = vesperMesh(1.5); scene.add(vesPerch.g); vesPerch.g.visible = !!save.vesperSeen;
    await build('stilled', STILLED, .75); await build('warden', BELLWARDEN, .85); await build('sable', CAST[6], .96); const sb = spawnActor('sable'); sb.autoGrip = true; sable = sb; sb.x = CAMP.x + HUB.sable[0]; sb.z = CAMP.z + HUB.sable[1]; sb.yaw = sb.baseYaw = HUB.sable[2]; camp.push(sb); if (state === 'hub') hubStats();
    await build('orsolo', CAST[3], 1); ready = true; bossesAhead();
  } catch (e) { $('msg').textContent = 'Could not build the characters: ' + e.message; console.error(e); }
  window.__dbgCairn = () => cairn;
  window.__star = () => { bfx.star = { L: [0, 2, 4], t: .6, T: 1.15, dmg: 0 }; };
  window.__fxTest2 = () => { addGapRing(0, 0, .01, 99, 1, 0, .5); bfx.gaps[bfx.gaps.length - 1].r = 5; addSweep(0, 2); const w = bfx.sweeps[bfx.sweeps.length - 1]; w.tele = 0; w.sp = .01; w.z = -3; };
  window.__fxTest = () => { addRing(-6, -4, 1.5, 1, 9, 5); addRing(-6, 3, 1.5, 1, 9, 5, false, 'a tolling bell'); addRing(5, -5, 1.5, 1, 9, 5, false, 'Cantor Mereth'); addRing(5, 3, 1, 1, 9, 0); for (const [i, src] of ['a Lantern Moth', 'a Glazer', 'a Listening Ear', 'Cantor Mereth', 'Cantor Orsolo', 'Hollis'].entries()) fireShot(-3 + i * 1.2, 0, 1.2, .2, 1, src); tele.push({ x: 0, z: -4, t: 1, type: 'f', m: sealMark(scene, 0, -4, .2, 0xa24cff) }); };
  window.__game = { get actors() { return ACTORS; }, get renderer() { return renderer; }, vision: k => startVision(k), bleed: (k, d) => bleed(1, d || .8, k || VISION_KEYS[0]), get bleeding() { return !!(vis && vis.flashing); }, tapes: () => openTapes(), get vis() { return vis; }, get visionOn() { return !!(vis && vis.on); }, get visionQ() { return visionQ; }, get scene() { return scene; }, dash: () => dash(), spark: () => spark(false), get GUARD() { return GUARD; }, shelf: () => openShelf(), die: q => die(q), attack: () => attack(), ff: (sec, step = 1 / 30) => { for (let t = 0; t < sec; t += step) { time += step; update(paused || (state === 'play' && talk) ? 0 : step); sceneFx(); } }, newRun: () => newRun(), dress: () => dressOde(true), say: (w, then) => startTalk(w, then), get time() { return time; }, get paused() { return paused; }, skip: () => { if (talk) skipTalk(); }, cling: e => startCling(e), hurt2: (e, d, big) => hurtEnemy(e, d, 0, 0, big), get vesper() { return vesper; }, get bark() { return barkS; }, get ghosts() { return ghosts.length; }, get picks() { return picks; }, get sparks() { return sparks; }, get sceneT() { return sceneT; }, get state() { return state; }, get pl() { return pl; }, get pa() { return pa; }, get ents() { return ents; }, get run() { return run; }, enterRoom: (k, r, ch) => enterRoom(k, r, ch), get banner() { return banner; }, get camp() { return CAMP; }, get doors() { return DOORS.map(d => d.reward); }, get doorsAll() { return DOORS; }, openDoors: () => { ents.forEach(e => { scene.remove(e.a.group); }); ents = []; waves = []; tele = []; clearT = -2; openDoors(); }, get bfx() { return bfx; }, get room() { return room; }, get arrive() { return arrive; }, get trouble() { return trouble; }, get happen() { return happen; }, plan: () => (planHappenings(), run.happen), get dbg() { return { waveI, wl: waves.length, door, clearT, tele: tele.length, ents: ents.length, waveT: +waveT.toFixed(2), tut: tut && tut.step, tmv: tut && tut.mv, sceneT: !!sceneT, arrive: !!arrive }; }, spawn: (t, x, z) => { const e = mkEnemy(t, x, z); ents.push(e); return e; }, flare: f => flare(f), win: () => win(), get door() { return door; }, hurt: d => hurtPlayer(d, 'a test'), report: () => report(), hub: () => showHub(), get paused() { return paused; }, get near() { return near && near.id; }, get talk() { return talk; }, interact: () => interact(), next: () => nextLine(), screen: () => curScreen(), map: f => openMap(f || 'play'), get mode() { return inputMode; }, killAll: () => ents.forEach(e => { if (!e.dying) hurtEnemy(e, 9999, 0, 0); }), get music() { return A.music.current(); }, get audio() { return A.music.status(); }, save };
})();

/* ---------- title, camp, menus ---------- */
let ready = false;
const SCREENS = ['rules', 'saves', 'title', 'hub', 'boon', 'dead', 'win', 'pause', 'settings', 'credits', 'howto', 'tracks', 'bench', 'map', 'controls', 'projects', 'gear', 'tapes', 'shelf'];
const BACKS = { rules: 'ruBack', saves: 'svBack', settings: 'oBack', credits: 'cBack', howto: 'hBack', tracks: 'sBack', pause: 'pRes', map: 'mBack', bench: 'bBack', controls: 'ctBack', projects: 'pjBack', gear: 'gBack', tapes: 'tBack', shelf: 'shBack' };
function curScreen() { for (const k of SCREENS) if (!$(k).classList.contains('hidden')) return k; return null; }
function show(id) {
  for (const k of SCREENS) $(k).classList.toggle('hidden', k !== id);
  if (id && id !== 'hub') setTimeout(() => { // land focus in the new screen so a controller or the arrow keys can drive it
    const s = $(id); if (s.classList.contains('hidden') || s.contains(document.activeElement)) return;
    const main = id === 'dead' ? $('deadBtn') : id === 'win' ? $('winBtn') : null; // the end screens land on the way out, not on the playtest rating
    const f = main || focusables(s).find(e => e.tagName !== 'TEXTAREA'); if (f) f.focus({ preventScroll: true });
  }, 40);
  else if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
}
function showTitle() {
  state = 'title'; show('title'); ['hud', 'boss', 'tb'].forEach(i => $(i).classList.add('hidden'));
  $('tPlay').textContent = save.runs ? 'Continue' : 'Wake up';
  $('tFoot').textContent = save.runs ? `${save.runs} escapes tried · ${save.wins} gates broken · ${VERSION}` : `${VERSION} · from the camp to the Spire`;
}
// the playtest guide comes up every time before play; 'Start playing' has the focus, so a returning player is one press away
$('tPlay').onclick = () => { unlock(); S.ui('ok'); let seen = false; try { seen = localStorage.getItem('unq_guide') === VERSION; } catch (e) { } if (seen && save.runs) { showHub(); return; } openGuide('hubGo'); }; // the guide once per version; after that, straight to the fire
$('tSaves').onclick = () => { back = 'title'; show('saves'); renderSaves(); S.ui('ok'); };
$('svBack').onclick = () => { S.ui('back'); show('title'); };
// switch save slot without reloading the page (a page in a frame can't always reload itself): the save object and its
// settings are refilled in place, so everything holding them sees the new slot
function useSlot(n) {
  slot = n; SK = slotKey(n); try { localStorage.setItem(SLOT_KEY, n); } catch (e) { }
  let d = null; try { d = JSON.parse(localStorage.getItem(SK)); } catch (e) { }
  const f = normSave(d || {}), opts = f.opts; delete f.opts;
  for (const k of Object.keys(save)) if (k !== 'opts') delete save[k]; Object.assign(save, f);
  for (const k of Object.keys(O)) delete O[k]; Object.assign(O, opts); save.opts = O;
  applyA11y(); pad.strength = O.rumV; pad.dz = O.dz; dprCap = qCap(); resize();
  try { hubStats(); campProj(); if (pa) pa.setWeapon(save.weapon || 'rattle'); dressOde(); } catch (e) { }
  showTitle(); show('saves');
}
function renderSaves(msg) {
  $('svLine').textContent = msg || `You are playing in slot ${slot + 1}.`;
  $('svList').innerHTML = [0, 1, 2].map(i => {
    let d = null; try { d = JSON.parse(localStorage.getItem(slotKey(i))); } catch (e) { }
    const sum = d ? `${d.runs || 0} runs · ${d.wins || 0} gates broken · ${d.embers || 0} glints · ${(d.pages || []).length} letters` : 'Empty. A fresh start.';
    return `<div class="up${i === slot ? ' eq' : ''}"><h4>Slot ${i + 1}${i === slot ? ' · in use' : ''}</h4><small>${sum}</small><button data-s="l:${i}" class="${i === slot ? 'no' : ''}">${i === slot ? 'Playing' : d ? 'Load' : 'Start here'}</button>${d ? `<button data-s="d:${i}" class="del">Delete</button>` : ''}</div>`;
  }).join('');
  $('svList').querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    const [t, i] = b.dataset.s.split(':'), n = +i;
    if (t === 'l') { if (n === slot) { S.ui('no'); return; } useSlot(n); S.ui('ok'); renderSaves(`Now playing in slot ${n + 1}.`); return; }
    if (!twice(b, 'Tap again to delete')) return;
    try { localStorage.removeItem(slotKey(n)); } catch (e) { } S.ui('back');
    if (n === slot) useSlot(n); renderSaves(n === slot ? `Slot ${n + 1} deleted. It starts fresh.` : `Slot ${n + 1} deleted.`);
  });
}
$('tSet').onclick = () => openSettings('title'); $('tSongs').onclick = () => pickSongs(); $('oSongs').onclick = () => pickSongs(); $('tCred').onclick = () => { back = 'title'; show('credits'); };
$('cBack').onclick = () => { S.ui('back'); show(back || 'title'); };
$('tHow').onclick = () => openGuide('title'); $('tCtl').onclick = () => openControls('title'); $('hBack').onclick = () => { S.ui('back'); try { localStorage.setItem('unq_guide', VERSION); } catch (e) { } if (back === 'hubGo') { showHub(); return; } show(back || 'title'); };
$('tTracks').onclick = () => openTracks('title'); $('hubTracks').onclick = () => openTracks('hub'); $('sBack').onclick = () => { S.ui('back'); show(back || 'title'); };
$('hubSet').onclick = () => openSettings('hub'); $('hubMap').onclick = () => openMap('hub');
// the soundtrack, playable from the title and from the radio at camp
function openTracks(from) { back = from; show('tracks'); renderTracks(); }
function renderTracks() {
  const on = audioOn ? A.music.current() : null, foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
  $('trackList').innerHTML = Object.entries(SONGS).filter(([k, T]) => T.radio !== false && (k !== 'hums' || save.proj.stage)).map(([k, T], i) => `<button class="trk${on === k ? ' on' : ''}" data-k="${k}"><span class="n">0${i + 1}</span><span class="t"><b>${T.title}</b><small>${T.where}</small></span><span class="p">${on === k ? '❚❚' : '▶'}</span></button>`).join('');
  $('trackNow').textContent = !audioOn ? 'Pick a song to start the music.' : on ? `Now playing: ${SONGS[on].title}` : radio === 'off' ? 'Music off.' : 'Tuning in...';
  $('trackList').querySelectorAll('.trk').forEach(b => { b.onclick = () => { unlock(); S.ui('ok'); radio = on === b.dataset.k ? 'off' : b.dataset.k; setTimeout(renderTracks, 150); }; if (b.dataset.k === foc) b.focus(); });
}

/* the camp: walk around, talk, spend glints, read the map, and go back in through the salt arch */
let calder = null, pell = null, sable = null, keshC = null, vesPerch = null, near = null, talk = null, marks = {};
const cost = lv => 20 + lv * 20;
const UPG = [
  { k: 'hpLv', n: 'Spool of Wire', d: '+15 max HP each run', max: 8, say: "There. Wound it twice. It'll hold a little longer." },
  { k: 'dmgLv', n: 'Lamp Oil', d: '+12% strike damage each run', max: 8, say: "Fresh oil. It'll burn louder when you swing." },
  { k: 'dashLv', who: 'sable', n: 'Courier\'s Soles', d: 'Dashes recharge 6% faster each run', max: 5, say: 'Drain-runner soles. Quiet, and quick. Nobody hears me coming. Nobody hears you.' },
  { k: 'embLv', who: 'sable', n: 'Deep Pockets', d: '+8% glints from every fallen foe and door', max: 5, say: 'More pockets. A courier never comes home with less than they went in with.' },
  { k: 'vesLv', who: 'sable', n: 'Salt for Vesper', d: 'Vesper\'s gauge fills 8% faster each run', max: 5, say: "I leave salt licks out on the flats. Vesper knows my scent now. It'll come quicker for you." },
  { k: 'forkLv', n: 'Mirror Glass', d: 'Flare recharges 8% faster each run', max: 5, say: 'A sliver of mirror behind your flame. It throws the light further, and it comes back quicker.' }
];
const tctx = () => ({ rulesBest: save.rulesBest || 0, ruleN: save.rules.length, seen: save.seen, here: state === 'play' && run ? dk() : 0, robe: save.charm === 'robe', ends: save.ends || 0, lastHappen: save.lastHappen || [], lastOuts: save.lastOuts || [], lastTrb: save.lastTrb || [], lastRelics: save.lastRelics || [], relics: save.relics.length, verses: save.verses || [], deaths: save.deaths || 0, freed: save.freed || 0, furthestRoom: save.furthest, rooms: ROOMS, horns: save.gear.includes('horns'), vesper: !!save.vesperSeen, runs: save.runs, wins: save.wins, last: save.last, furthest: save.furthest, hpLv: save.hpLv, dmgLv: save.dmgLv, forkLv: save.forkLv, embers: save.embers, scrap: save.scrap, pages: save.pages.length, proj: save.proj, tapes: save.tapes, lost: save.lost, guards: save.guards || {}, woken: save.woken || 0 });
function showHub() {
  state = 'hub'; paused = false; show('hub'); ['hud', 'boss', 'tb'].forEach(i => $(i).classList.add('hidden')); document.body.classList.remove('cine');
  clearRoom(); campProj(); pa.x = CAMP.x + HUB.spawn[0]; pa.z = CAMP.z + HUB.spawn[1]; pa.yaw = Math.PI; pa.seize = 0; pa.dashT = 0; pa.vx = pa.vz = 0; pa.sink = 0; pa.group.visible = true; pa.echoAmt = 0; pa.control = 0; if (pa.P.base) Object.assign(pa.P, pa.P.base); pa.slots = [];
  if (afterRun) { const k = (VISION_FOR[afterRun] || []).concat(VISION_FOR.camp).find(x => !(save.visions || []).includes(x)); afterRun = null; if (k) setTimeout(() => { if (state === 'hub' && !talk && !(vis && vis.on)) startVision(k); }, 1500); } // back from a run: the camp has something to show
  G.uDist.value = 0; pa.U.uControl.value = .12; pa.U.uDesat.value = 0; $('vig').style.opacity = 0; $('hurtF').style.opacity = 0; $('tut').classList.add('hidden'); talk = null; near = null; $('dlg').classList.add('hidden'); hubStats();
  if ((ODE_LOOK.burns || 0) !== burnsN()) dressOde(true); // a Cantor fell on the last run: the coat shows it
  // the important news is told as soon as Ode wakes; the rest waits for Ode to walk over
  hint('camp'); if (save.deaths >= 3 && !O.assist) hint('unbroken');
  if (save.runs >= 1) lore('lo_hands'); if (save.runs >= 2) lore('lo_salt'); if (save.wins >= 1) lore('lo_seven');
  const t = pickTalk('calder', tctx(), save.seen); if (t && t.id && t.pri >= 85) setTimeout(() => { if (state === 'hub' && !talk && curScreen() === 'hub') startTalk('calder'); }, 1100);
}
function hubStats() {
  $('hubEmb').textContent = save.embers; $('hubScrap').textContent = save.scrap;
  if (save.seen.includes('c_tapes5') && !save.tapes.includes('t6')) { save.tapes.push('t6'); store(); }
  marks = { calder: hasNew('calder', tctx(), save.seen), pell: hasNew('pell', tctx(), save.seen), sable: !!sable && hasNew('sable', tctx(), save.seen), kesh: hasNew('kesh', tctx(), save.seen) };
}
function hubNear() {
  let best = null, bd = 1e9;
  for (const o of HUB.objs) { if (o.id === 'pell' && !pell || o.id === 'sable' && !sable || o.id === 'vesper' && !save.vesperSeen || o.id === 'bed' && (save.runs || 0) < 1 || o.needs && !save.proj[o.needs]) continue; const d = Math.hypot(pa.x - CAMP.x - o.at[0], pa.z - CAMP.z - o.at[1]); if (d < o.r && d < bd) { bd = d; best = o; } }
  return best;
}
// Out past the salt, across a narrow strait, there's an island where nothing is ever quiet. Kesh goes there to sharpen its antlers.
const WHET = 4;
function whetAntlers() {
  lore('lo_whet');
  if (!save.gear.includes('horns')) { S.ui('no'); showBanner('', 'A slab of black stone from the island. Nothing of yours needs it yet.'); return; }
  if (save.whet) { S.ui('ok'); showBanner('', 'The antlers are as sharp as salt gets.'); return; }
  if (save.scrap < WHET) { S.ui('no'); showBanner('', `Kesh wants ${WHET} scrap to bed the stone in before it will let the antlers near it.`); return; }
  save.scrap -= WHET; save.whet = 1; store(); hubStats(); S.reward('mend'); A.tone(1320, .5, 'triangle', .04, 660); A.tone(990, .7, 'triangle', .03, 495);
  burst(pa.x, 1, pa.z, 40, C_TEAL, 2.5, 2.5, .8); stamp('Antlers whetted');
  showBanner('', "Kesh draws the antlers down the groove until they sing. +25% damage with Kesh's antlers.");
}
function interact() {
  if (state !== 'hub' || talk || curScreen() !== 'hub' || !near) return;
  const id = near.id;
  if (id === 'calder') startTalk('calder');
  else if (id === 'sable') { if (hasNew('sable', tctx(), save.seen)) startTalk('sable', () => openBench(null, 'sable')); else { S.ui('ok'); openBench(null, 'sable'); } }
  else if (id === 'kesh') startTalk('kesh', keshGift);
  else if (id === 'whet') whetAntlers();
  else if (id === 'tunnel') { save.startInner = !save.startInner; store(); S.ui('ok'); showBanner('', save.startInner ? 'Next run starts up the tunnel, in the Glazeworks. Two gifts to make up for it.' : 'Next run starts at the Quiet Market, the long way round.'); }
  else if (id === 'rules') { S.ui('ok'); lore('lo_rules'); openRules(); }
  else if (id === 'perch') { S.ui('ok'); lore('lo_kite'); showBanner('', `${save.freed || 0} kites let go. Three of them stayed.`); }
  else if (id === 'vesper') startTalk('vesper');
  else if (id === 'pell') { if (hasNew('pell', tctx(), save.seen)) startTalk('pell', openBench); else { S.ui('ok'); openBench(); } }
  else if (id === 'radio') { S.ui('ok'); jUnlock('saltwire'); lore('lo_tower'); openTracks('hub'); }
  else if (id === 'board') { S.ui('ok'); openProjects(); }
  else if (id === 'dummy') campStrike();
  else if (id === 'bed') bedLetter();
  else if (id === 'tally') { S.ui('ok'); lore('lo_tally'); const n = save.woken || 0; showBanner(`${n} woken`, n ? 'Calder cuts a mark for every one. "Not for us. So somebody remembers they were here."' : 'Nothing cut yet. Calder keeps the knife by the wall anyway.'); }
  else if (id === 'settlers') settlersTalk();
  else if (id === 'relics') { S.ui('ok'); lore('lo_relics'); relicLook(); }
  else if (id === 'chart') { S.ui('ok'); lore('lo_chart'); openMap('hub'); }
  else if (id === 'tower') { S.ui('ok'); lore('lo_tower2'); showBanner('', TOWER_LINES[(save.runs || 0) % TOWER_LINES.length]); }
  else if (id === 'shrine') { S.ui('ok'); lore('lo_cairn'); showBanner('', 'Nine candles. The newcomers light one for every name they can\'t find out here. More every week.'); }
  else if (id === 'gear') { S.ui('ok'); openGear(); }
  else if (id === 'deck') { S.ui('ok'); openTapes(); }
  else if (id === 'shelf') { S.ui('ok'); openShelf(); }
  else if (id === 'gate') { if (!ready) { S.ui('no'); return; } enterHalcyon(); }
}
// under the corner of the bedroll: the letter Ode wrote last night, about the run before. The first one goes in the ledger
function bedLetter() {
  verse('k_letter');
  S.ui('ok'); const P = PAGES.find(p => p.id === 'l0'); if (P && !save.pages.includes('l0')) { takePage(P); return; }
  const L = save.last, h = save.lastHappen || [], t = save.lastTrb || [], n = save.runs || 0, lines = [];
  if (!L) lines.push('Nothing yet. Just my name, three times, in different handwriting.');
  else if (L.won) lines.push('I went all the way up. I don\'t remember the way down. I remember the note breaking.');
  else if (L.quit) lines.push(`I walked out in ${L.where.toLowerCase()}. That's allowed. I wrote it down so I'd believe it.`);
  else lines.push(`Got as far as ${L.where.toLowerCase()}${L.cause ? `. ${L.cause[0].toUpperCase() + L.cause.slice(1)} stopped me` : ''}.`);
  if (h.includes('fell')) lines.push('Found my own torch where I fell. Still warm.');
  if ((save.lastOuts || []).includes('slipped')) lines.push('A procession passed and nobody looked up. Sleep well, all of you.');
  if ((save.lastOuts || []).includes('seen')) lines.push('A procession saw me. All of them at once. Give them the whole room next time.');
  if (h.includes('hollis')) lines.push('He looked in. Everything turned its face to me. I heard him. I am still not going.');
  if (h.includes('kite')) lines.push('A kite I let go came back with warm eyes.');
  if (h.includes('echo')) lines.push('Another echo, wearing my coat. It gave me back something I wrote.');
  if (h.includes('lanterns')) lines.push((save.lastOuts || []).includes('lanterns_all') ? 'Somebody let lanterns go and I carried every one of them up.' : 'Somebody let lanterns go. I carried what I could.');
  if ((save.lastRelics || []).length) { const R = RELICS.find(x => x.id === save.lastRelics[0]); if (R) lines.push(`Took ${R.n.toLowerCase().replace(/^the |^a /, 'a ')} off a cairn. Somebody carried it further than I did.`); }
  if (h.includes('woken')) lines.push('Someone I woke rang a bell backwards from a window.' + (save.woken ? ` ${save.woken} awake now.` : ''));
  if (h.includes('kilndoor')) lines.push('Somebody was knocking inside a kiln. I knocked back, then I broke the door.');
  if (h.includes('namestone')) lines.push('There is a stone in the Garden with my name on it. Was.');
  if (h.includes('petition')) lines.push('I signed a petition in the Seven Seats. Under a lot of names.');
  if (h.includes('foe')) lines.push('Something in my coat came at me. Its hands were white. Mine aren\'t. I checked. I checked again.');
  if (h.includes('hear')) lines.push('Somebody was hiding in a barrel, humming wrong so they\'d stay awake. I heard them.');
  if (h.includes('signal')) lines.push('I lit a beacon. Somebody out on the salt lit one back.');
  if (t.includes('hands')) lines.push('The walls had hands. They took what I was carrying. I took some of it back.');
  if (t.includes('lullaby')) lines.push('A room sang me to sleep. Nearly. Keep my lamp lit.');
  if (t.includes('firing')) lines.push('They fired the kilns with me inside. Still warm.');
  if (t.includes('vigil')) lines.push('I put out the vigil candles. It felt like being rude at a funeral. It was the right thing.');
  if (t.includes('session')) lines.push('The council sat over me. Verdicts in straight lines. I stood between them.');
  if (t.includes('dark')) lines.push('The lamps were out. Just me and the torch.');
  if (t.includes('lamp')) lines.push('Someone in there is still keeping lamps lit.');
  lines.splice(4); lines.push(['Keep my lamp lit.', 'Lamplight, carry me.', 'Seven little rules. Break one tomorrow.', 'Are my hands white? Not yet.', 'Turn around. Nobody. Good.'][n % 5]);
  showBanner('Under the bedroll', '"' + lines.join(' ') + '"');
}
// the newcomers: people who walked out of Halcyon after a Cantor fell. Each has something to say, and more come as more falls
const SETTLERS = [
  [ // out of the Market and the Stair, after Ode's first runs
    ['A woman who sold lamp oil', '"I woke up holding a coin I\'d been holding for six years. I still have it. I can\'t spend it."'],
    ['A boy, maybe twelve', '"Is it true you go back in? On purpose? Can I watch you leave next time?"'],
    ['An old porter', '"They said the hum was for our own good. It was. It was so good I forgot my daughter\'s name. I\'m out here to learn it again."']],
  [ // the Bellyard, after Vell
    ['A bell apprentice', '"Vell trained me. He was kind, mostly. He said a quiet bell is a lonely bell, and he never let one be lonely."'],
    ['Another apprentice', '"When he fell every bell in the yard stopped at once. We heard ourselves breathing. Half of us cried. Half of us ran. We\'re the ones who ran."']],
  [ // past the gate
    ['A gate guard', '"Twelve years at Orsolo\'s gate. I never once saw it open from the inside. Then you came through it from the wrong side."'],
    ['A mother from the inner city', '"He taught my son one note. Only one. He said it was the only one anyone would ever need."']],
  [ // the Honoured Garden, after Mereth
    ['A gardener', '"Mereth knew every stone by name. She\'d tell you the name before you asked. That was the worst of it."'],
    ['The gardener\'s wife', '"There are lanterns burning in the garden that nobody lit. The Static say it\'s the Woken, coming back to visit."']],
  [ // after Hollis
    ['A clerk from the Seven Seats', '"The Spire is dark at night now. People in the city keep looking up at it, waiting for it to tell them what to do."'],
    ['Someone who won\'t give a name', '"Some of them want to go back in. Can you believe that? Some days I can."']]
];
function settlersTalk() {
  const G = save.guards || {}, tiers = [save.runs >= 2, !!G.e, save.wins >= 1, !!G.m, (save.ends || 0) >= 1], pool = [];
  SETTLERS.forEach((L, i) => { if (tiers[i]) L.forEach((x, j) => pool.push([i, j, x])); });
  if (!pool.length) return; save.setHeard = save.setHeard || []; const fresh = pool.filter(([i, j]) => !save.setHeard.includes(i + '.' + j)), pick = (fresh.length ? fresh : pool)[fresh.length ? 0 : ri(pool.length)];
  const key = pick[0] + '.' + pick[1]; if (!save.setHeard.includes(key)) { save.setHeard.push(key); store(); } S.ui('ok'); lore('lo_settlers');
  showBanner(pick[2][0], pick[2][1]); hubStats();
}
function relicLook() {
  const G = save.guards || {}, L = [];
  if (G.e) L.push(save.proj.rehang ? "Vell's hand bell, hung on a cord over the table. The apprentices ring it when you leave." : "Vell's hand bell. Nobody wants to be the first to ring it.");
  if (save.wins >= 1) L.push("Three bars from Orsolo's gate, bent where they broke.");
  if (G.m) L.push(save.proj.relight ? "Mereth's lantern, burning teal now." : "Mereth's lantern, cold. The gardeners keep looking at it.");
  if (G.a) L.push("Aurel's brass ear-horn. Kesh won't go near it. Sable says it still listens.");
  if (G.c) L.push("A shard of Corra's glass. It shows the camp a little wrong, and a little kinder.");
  if (G.i) L.push("One of Ismay's slips, torn in half. Nobody has read what it said. Nobody wants to.");
  if ((save.ends || 0) >= 1) L.push("A length of Hollis's string, cut. It still hums if you hold it too long.");
  showBanner('What the Cantors left', L[(relicLook.i = ((relicLook.i ?? -1) + 1)) % L.length]);
}
const TOWER_LINES = ['From up here the hum is just a sound. You can hear where it stops.', 'The signal fire, burning bright. From inside the walls it is the one thing that isn\'t white.', 'Peace, they vowed. From up here the Spire looks like a white robe hung on a nail.', 'Somebody in Halcyon is looking at this fire right now, with their hands in their sleeves.', 'Sable has marked the Warden lairs on the chart in red chalk.', 'A light in the Bellyard. Someone else is ringing a bell out of time.', 'The north wall looks smaller from the lookout. That is Sable\'s favourite thing about it.'];
function enterHalcyon() { radio = null; campPick = null; S.door(); rum(200, .3, .5); show(null); newRun(); }
// dialogue: typed out, a line at a time
const WHO = { SABLE: ['Sable', 'the static · courier', '#c9a8ff', 1.15], KESH: ['Kesh', 'a creature of the salt', '#e6e0c8', 1.6], VESPER: ['Vesper', 'the dragon', '#9ffcf2', .6], CALDER: ['Calder', 'the static · keeper of the fire', '#3fd6c8', 1], PELL: ['Pell', 'the static · wire and lamps', '#ffb347', 1.4], ODE: ['Ode', '', '#e6e0c8', 1.2], ORSOLO: ['Cantor Orsolo', 'the second of the seven · keeper of the north gate', '#a24cff', .7], HOLLIS: ['Hollis', 'the first of the seven', '#d2b4ff', .62] };
// Hades-style portraits: the speaker's own model, rendered live as a bust beside the name, three-quarter on, cut out from the room
const PRT = { W: 300, H: 375, rt: null, cam: new THREE.PerspectiveCamera(30, 300 / 375, .05, 40), buf: null, n: 0, box: new THREE.Box3(), cc: new THREE.Color() };
PRT.cam.layers.enableAll(); // the bust is drawn even when its owner is off the main screen
function speakerObj(sp) {
  const k = sp.toLowerCase(), m = run && run.meet && run.meet.who === k ? run.meet.a : null;
  const a = m || (sp === 'ODE' ? pa : sp === 'CALDER' ? calder : sp === 'PELL' ? pell : sp === 'SABLE' ? sable : sp === 'KESH' ? keshC : sp === 'VESPER' ? (vesper || vesPerch) : (sp === 'ORSOLO' || sp === 'HOLLIS') && boss ? boss.a : null);
  const o = a && (a.group || a.g); PRT.isA = !!(a && (a.group || sp === 'KESH')); PRT.a = a; return o && o.parent && o.visible ? o : null;
}
function portraitSigil(W) {
  const c = $('dlgP'), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.strokeStyle = W[2]; g.fillStyle = W[2]; g.lineWidth = 6;
  g.globalAlpha = .5; g.beginPath(); g.arc(c.width / 2, c.height * .55, c.width * .3, 0, 6.283); g.stroke(); g.globalAlpha = .9;
  g.font = `900 ${c.width * .3 | 0}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(W[0].replace('Cantor ', '')[0], c.width / 2, c.height * .56); g.globalAlpha = 1;
}
function portraitFrame(force) {
  if (!talk || !talk.sp || $('dlg').classList.contains('hidden')) return;
  if (!force && (!O.q || PRT.n++ % (O.q >= 2 ? 3 : 6))) return; // reading pixels back stalls the GPU a little: keep it occasional
  const o = speakerObj(talk.sp), W = WHO[talk.sp]; if (!o) { if (force) portraitSigil(W); return; }
  if (!PRT.rt) { PRT.rt = new THREE.WebGLRenderTarget(PRT.W, PRT.H); PRT.buf = new Uint8Array(PRT.W * PRT.H * 4); PRT.img = new ImageData(PRT.W, PRT.H); }
  // people: frame on the head itself. Kesh and Vesper: frame on the top of whatever they are
  let h, y0, cx, cz, ty; const H = PRT.a.def && PRT.a.def.H;
  if (H) { h = H * o.scale.y; cx = o.position.x; cz = o.position.z; y0 = o.position.y; ty = y0 + h * .84; }
  else { const B = PRT.box.setFromObject(o), mid = o.position.lengthSq() > .01; y0 = mid ? o.position.y : B.min.y; h = Math.min(3, B.max.y - y0); cx = mid ? o.position.x : (B.min.x + B.max.x) / 2; cz = mid ? o.position.z : (B.min.z + B.max.z) / 2; ty = y0 + h * .7; }
  const yaw = PRT.isA ? o.rotation.y : Math.atan2(cam.position.x - cx, cam.position.z - cz);
  const ang = yaw + (talk.sp === 'ODE' ? .55 : .45), vh = Math.max(.5, h * (H ? .5 : .9)), dist = vh / 2 / Math.tan(15 * Math.PI / 180);
  PRT.cam.position.set(cx + Math.sin(ang) * dist, ty + h * .04, cz + Math.cos(ang) * dist); PRT.cam.lookAt(cx, ty, cz); PRT.cam.updateMatrixWorld();
  const prev = renderer.getRenderTarget(), ca = renderer.getClearAlpha(); renderer.getClearColor(PRT.cc);
  renderer.setRenderTarget(PRT.rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(o, PRT.cam);
  renderer.readRenderTargetPixels(PRT.rt, 0, 0, PRT.W, PRT.H, PRT.buf); renderer.setRenderTarget(prev); renderer.setClearColor(PRT.cc, ca);
  const d = PRT.img.data, row = PRT.W * 4; for (let y = 0; y < PRT.H; y++) d.set(PRT.buf.subarray((PRT.H - 1 - y) * row, (PRT.H - y) * row), y * row);
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 10 ? 255 : 0; // solid cutout: the surface shader writes soft alpha that lets the backdrop bleed through
  $('dlgP').getContext('2d').putImageData(PRT.img, 0, 0);
}
function startTalk(who, then) {
  const t = pickTalk(who, tctx(), save.seen); if (!t) { if (then) then(); return; }
  if (t.id && !save.seen.includes(t.id)) { save.seen.push(t.id); store(); }
  jUnlock(who); if (t.id === 'c_saltwire') jUnlock('saltwire');
  talk = { who, lines: t.lines, i: -1, then, actor: who === 'calder' ? calder : who === 'pell' ? pell : who === 'sable' ? sable : who === 'orsolo' || who === 'hollis' ? boss && boss.a : null, s: '', n: 0 }; S.ui('ok'); nextLine(); hubStats();
  if (state === 'play') { document.body.classList.add('cine'); joy = null; jx = jy = 0; mouse.down = false; for (const k in keys) keys[k] = 0; }
}
function nextLine() {
  if (!talk) return;
  if (talk.i >= 0 && talk.n < talk.s.length) { talk.n = talk.s.length; $('dlgT').textContent = talk.s; return; } // finish the line first
  talk.i++;
  if (talk.i >= talk.lines.length) { const f = talk.then; talk = null; $('dlg').classList.add('hidden'); S.ui('back'); if (state === 'play' && !boss) document.body.classList.remove('cine'); if (f) f(); return; }
  const [sp, line] = talk.lines[talk.i], W = WHO[sp]; talk.s = line; talk.n = 0; talk.sp = sp;
  $('dlgWho').innerHTML = `${W[0]}<span>${W[1]}</span>`; $('dlg').style.setProperty('--pc', W[2]); $('dlg').classList.toggle('odeP', sp === 'ODE'); $('dlgWho').style.color = W[2]; $('dlgT').textContent = ''; $('dlg').style.borderColor = W[2];
  $('dlg').classList.remove('hidden'); portraitFrame(true);
  const a = sp === 'ODE' ? pa : talk.actor; if (a && a.play && !a.busy() && !a.slots.some(q => q.name === 'talk')) a.play('talk', { react: true, speed: .75 + Math.random() * .2 });
}
function keshGift() {
  if (save.gear.includes('horns') || !save.seen.includes('k_antlers')) return;
  save.gear.push('horns'); store(); jUnlock('w_horns'); stamp("Kesh's antlers"); S.reward('gift'); rum(200, .3, .6); burst(keshC.x, 1, keshC.z, 40, C_TEAL, 3, 3, .8);
  showBanner('', "Kesh's antlers are in the gear case."); hubStats();
}
function skipTalk() { if (!talk) return; talk.i = talk.lines.length - 1; talk.n = talk.s.length; nextLine(); }
$('dlg').onclick = () => nextLine();
$('prompt').onclick = () => interact();
// Pell's bench: upgrades that last between runs
let benchWho = 'pell';
function openBench(line, who = 'pell') { benchWho = who; back = 'hub'; show('bench'); $('benchKick').textContent = who === 'sable' ? "sable's post" : "pell's workbench"; $('benchH').textContent = who === 'sable' ? 'Courier\'s goods' : 'Make something that lasts'; renderBench(line || (who === 'sable' ? 'Feet, pockets, and the dragon. That\'s what I trade in.' : pickTalk('pell', { ...tctx(), runs: -1 }, TALKALL).lines[0][1])); }
const TALKALL = ['p_hi', 'p_rattle', 'p_porcelain', 'p_rich', 'p_maxed', 'p_scrap', 'p_rack', 'p_gear', 'p_spark']; // treat Pell's story lines as told, for a pool line
function renderBench(line) {
  $('benchEmb').textContent = save.embers; if (line) $('benchLine').textContent = line;
  const foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.i : null;
  $('benchList').innerHTML = UPG.map((u, i) => {
    if ((u.who || 'pell') !== benchWho) return '';
    const lv = save[u.k] || 0, c = cost(lv), mx = lv >= u.max, poor = save.embers < c;
    return `<div class="up"><h4>${u.n}</h4><small>${u.d}</small><div class="pips">${Array.from({ length: u.max }, (_, j) => `<i class="${j < lv ? 'on' : ''}"></i>`).join('')}</div><button data-i="${i}" class="${mx || poor ? 'no' : ''}">${mx ? 'Mastered' : `Make it · ${c} ✦`}</button></div>`;
  }).join('');
  $('benchList').querySelectorAll('button').forEach(b => { b.onclick = () => buy(+b.dataset.i); if (b.dataset.i === foc) b.focus(); });
}
function buy(i) {
  const u = UPG[i], lv = save[u.k] || 0;
  if (lv >= u.max || save.embers < cost(lv)) { S.ui('no'); rum(80, .2, 0); return; }
  save.embers -= cost(lv); save[u.k] = lv + 1; store(); S.ui('buy'); rum(90, .1, .4); renderBench(u.say); hubStats();
  const who = u.who === 'sable' ? sable : pell; if (who && who.play) who.play('chop', { react: true, speed: 1.4 });
}
$('bBack').onclick = () => { S.ui('back'); show('hub'); };
// the Static's board: camp projects built with scrap. Each one changes the camp, and some change the runs
const PROJ = [
  { k: 'lights', n: 'More lights', d: 'String the rest of Pell\'s bulbs over the fire. The camp glows a little warmer.', cost: 2 },
  { k: 'garden', n: 'Salt garden', d: 'Grow glowing salt crystals along the path to the arch.', cost: 2 },
  { k: 'dummy', n: 'Practice dummy', d: 'A straw dummy in an old glaze. Practise your strikes at camp.', cost: 3 },
  { k: 'stage', n: 'The lamp platform', d: 'A platform by the radio where the Static light their signal lamps, out where Halcyon can see. Unlocks Everybody Hums on the radio.', cost: 4, pages: 2 },
  { k: 'rack', n: 'Pell\'s gift rack', d: 'Pell keeps a spare gift ready. Start every run with one.', cost: 6 },
  { k: 'tunnel', n: "The Static's tunnel", d: "Dig under the north wall and come up past Orsolo's gate. Start a run in the Glazeworks, with two gifts to make up for the rooms you skipped.", cost: 6, req: () => save.wins >= 1, how: "Break Orsolo's gate first" },
  { k: 'chart', n: "Sable's chart", d: 'Sable chalks Halcyon onto a table, district by district, as you walk it. She marks what she hears too.', cost: 2, req: () => (save.furthest || 0) >= 2, how: 'Reach the Hushed Stair' },
  { k: 'tower', n: 'The lookout', d: 'Scaffold at the east edge, high enough to see the city. Sable spots the Wardens before you meet them: Wardens pay half again more glints.', cost: 5, req: () => (save.furthest || 0) >= 3, how: 'Reach the Bellyard' },
  { k: 'shrine', n: 'A cairn for the Woken', d: 'The newcomers want a place to remember the ones still inside. Every Stilled you wake leaves 2 more glints.', cost: 4, req: () => (save.woken || 0) >= 30, how: () => `Wake 30 Stilled (${save.woken || 0} so far)` },
  { k: 'rehang', n: "Vell's bell, rehung", d: "The bell apprentices hang their old master's hand bell by the arch. Ring it on the way out: start every run with Vesper a quarter awake.", cost: 4, req: () => !!(save.guards && save.guards.e), how: 'Silence Cantor Vell' },
  { k: 'relight', n: "Mereth's lantern, relit", d: 'The gardeners relight her lantern, teal this time. It keeps you warm on the road: +15 max health.', cost: 5, req: () => !!(save.guards && save.guards.m), how: 'Silence Cantor Mereth' },
  { k: 'perch', n: 'The kite perch', d: 'A tall pole by the arch. The kites you let go come and rest on it, warm-eyed.', cost: 3, req: () => (save.freed || 0) >= 3, how: () => `Let 3 kites go (${save.freed || 0} so far)` }
];
// the Seven Rules: Halcyon's own laws, cut into a stone at camp. Choose to run under them; each one makes it harder and pays more.
function rule(k) { return !!(run && run.rules && run.rules.includes(k)); }
// glints carried home, plus 15% for every rule run under; a win under rules also pays scrap and can unlock things
function payRules(won) {
  const n = run.rules ? run.rules.length : 0, g = Math.round(run.embers * (1 + .15 * n)); run.ruleExtra = g - run.embers;
  if (won && n) { save.scrap += n; if (n > (save.rulesBest || 0)) save.rulesBest = n; if (n >= 3) lore('lo_rules3'); if (n >= 7) lore('lo_rules7'); }
  return g;
}
function openRules() { back = 'hub'; show('rules'); renderRules(); }
function renderRules() {
  const n = save.rules.length; $('ruleLine').textContent = (n === 7 ? 'All seven, the way they taught you in your sleep. ' : '') + (n ? `Under ${n} rule${n > 1 ? 's' : ''}: +${n * 15}% glints, and ${n} scrap if you reach the top.` : 'Seven little rules they taught you in your sleep. None chosen: Halcyon as it is.');
  $('ruleBest').textContent = save.rulesBest || 0;
  $('ruleList').innerHTML = RULES.map((r, i) => { const on = save.rules.includes(r.k); return `<div class="up${on ? ' eq' : ''}"><h4>${i + 1}. ${r.n}</h4><small><i>"${r.h}"</i><br>${r.d}</small><button data-k="${r.k}">${on ? 'Living by it' : 'Take it on'}</button></div>`; }).join('');
  $('ruleList').querySelectorAll('button').forEach(b => b.onclick = () => { const k = b.dataset.k, i = save.rules.indexOf(k); if (i >= 0) save.rules.splice(i, 1); else save.rules.push(k); store(); S.ui(i >= 0 ? 'back' : 'buy'); campProj(); renderRules(); const nb = $('ruleList').querySelector(`[data-k="${k}"]`); if (nb) nb.focus(); });
}
$('ruBack').onclick = () => { S.ui('back'); show('hub'); };
function openProjects() { back = 'hub'; show('projects'); renderProjects(); }
function renderProjects(line) {
  $('projScrap').textContent = save.scrap; if (line) $('projLine').textContent = line;
  const foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.i : null;
  $('projList').innerHTML = PROJ.map((u, i) => {
    const done = save.proj[u.k], lock = u.pages && save.pages.length < u.pages || u.req && !u.req(), poor = save.scrap < u.cost;
    return `<div class="up"><h4>${u.n}</h4><small>${u.d}</small>${lock ? `<span class="req">${u.req && !u.req() ? (typeof u.how === 'function' ? u.how() : u.how) : `Needs ${u.pages} letters (${save.pages.length} found)`}</span>` : ''}<button data-i="${i}" class="${done || lock || poor ? 'no' : ''}">${done ? 'Built' : `Build it · ${u.cost} ⚙`}</button></div>`;
  }).join('');
  $('projList').querySelectorAll('button').forEach(b => { b.onclick = () => buildProj(+b.dataset.i); if (b.dataset.i === foc) b.focus(); });
}
function buildProj(i) {
  const u = PROJ[i]; if (save.proj[u.k] || save.scrap < u.cost || u.pages && save.pages.length < u.pages || u.req && !u.req()) { S.ui('no'); rum(80, .2, 0); return; }
  save.scrap -= u.cost; save.proj[u.k] = true; store(); S.ui('buy'); rum(120, .2, .5); campProj(); hubStats();
  renderProjects(['Done. It already feels less quiet out here.', 'Built. Calder will have something to say about that.', 'There. Halcyon can see it from the wall.'][i % 3]);
}
$('pjBack').onclick = () => { S.ui('back'); show('hub'); }; $('pjMap').onclick = () => openMap('hub');
// the gear case: Ode's weapons (bought with tones) and coats (earned)
const COAT_REQ = {
  rust: { ok: () => true, txt: '' },
  signal: { ok: () => save.wins >= 1, txt: () => "Break Orsolo's gate once" },
  night: { ok: () => save.scrap >= 3 || save.coats.includes('night'), cost: 3, txt: () => 'Costs 3 scrap' },
  stage: { ok: () => !!save.proj.stage, txt: () => 'Build the lamp platform' },
  glaze: { ok: () => save.pages.length >= 6, txt: () => `Find 6 letters (${save.pages.length} found)` },
  dawn: { ok: () => (save.ends || 0) >= 1, txt: () => 'Silence Hollis' },
  grey: { ok: () => (save.rulesBest || 0) >= 4, txt: () => `Reach the top under 4 of the Seven Rules (best: ${save.rulesBest || 0})` }
};
// keepsakes: one at a time, earned by playing, each bends a run a little
const CHARMS = {
  lighter: { n: "Calder's lighter", d: '+15 max HP.', got: () => save.runs >= 2, how: 'Go into Halcyon twice', f: () => { pl.maxhp += 15; } },
  spool: { n: "Pell's spare spool", d: '+1 Sparkwire coil.', got: () => save.hpLv + save.dmgLv + save.forkLv >= 3, how: "Buy 3 upgrades at Pell's bench", f: () => { pl.spMax++; pl.spCh++; } },
  setlist: { n: 'A bundle of letters', d: 'Flare recharges 20% faster.', got: () => save.pages.length >= 3, how: 'Find 3 letters', f: () => { pl.flareMax *= .8; } },
  peg: { n: 'A moth in a jar', d: 'Dash recharges 35% faster.', got: () => save.deaths >= 4, how: 'Fall in Halcyon 4 times', f: () => { pl.dashCdMax *= .65; } },
  clapper: { n: 'Bell clapper', d: '+30% damage to Bellwardens and Cantors.', got: () => save.furthest >= ROUTE.findIndex(r => r && r.d === 3), how: 'Reach the Bellyard', f: () => { pl.clap = true; } },
  robe: { n: "Orsolo's robe", d: '+35% damage. Hollis\'s hold starts in the first district and tightens half again as fast.', got: () => !!save.robe, how: 'Take it from where he fell', f: () => { pl.dmg *= 1.35; pl.robe = true; } },
  feather: { n: "A kite's feather", d: 'Kites take twice as long to see you, and you move 8% faster.', got: () => (save.freed || 0) >= 8, how: () => `Let 8 kites go (${save.freed || 0} so far)`, f: () => { pl.feather = true; pl.spd *= 1.08; } },
  candle: { n: 'A candle from row four', d: '+10 max HP. The Honoured take 40% more damage from you.', got: () => save.furthest >= 7, how: 'Reach the Honoured Garden', f: () => { pl.maxhp += 10; pl.candle = true; } },
  plate: { n: 'The sixth seat-plate', d: '+20% damage to Cantors.', got: () => save.furthest >= 8, how: 'Reach the Seven Seats', f: () => { pl.plate = true; } },
  horn: { n: "Aurel's ear-horn", d: 'You fight quieter: the Listening Ears hear you at half the distance, and your first strike on anything lands 50% harder.', got: () => !!(save.guards && save.guards.a), how: 'Silence Cantor Aurel', f: () => { pl.quiet = true; } },
  pencil: { n: "Ismay's red pencil", d: 'Flare recharges 15% faster, and dashes 10% faster. She used to mark both wrong.', got: () => !!(save.guards && save.guards.i), how: 'Silence Cantor Ismay', f: () => { pl.flareMax *= .85; pl.dashCdMax *= .9; } },
  ladle: { n: "Corra's ladle-chip", d: 'Glaze wears off you 60% faster, and a glazed throat clears twice as fast.', got: () => !!(save.guards && save.guards.c), how: 'Silence Cantor Corra', f: () => { pl.glzRes = true; } },
  pick: { n: 'A sliver of the gate', d: '+12% chance to land a double-damage strike.', got: () => save.wins >= 1, how: "Break Orsolo's gate", f: () => { pl.crit += .12; } }
};
const RESTRING = 2; // scrap per weapon level
function openGear() { back = 'hub'; show('gear'); renderGear(); }
function renderGear(line) {
  $('gearTones').textContent = save.embers; $('gearScrap').textContent = save.scrap; if (line) $('gearLine').textContent = line;
  const foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.g : null;
  $('gearW').innerHTML = Object.entries(WEAPONS).map(([k, W]) => {
    const own = save.gear.includes(k), on = weapon() === k, poor = save.embers < W.cost;
    return `<div class="up${on ? ' eq' : ''}"><h4>${W.n}</h4><small>${W.s}</small><p class="wd">${W.d}</p><button data-g="w:${k}" class="${!own && (poor || W.gift) ? 'no' : ''}">${on ? 'In hand' : own ? 'Take it' : W.gift ? 'A gift from Kesh' : `Unlock · ${W.cost} glints`}</button>${own ? (() => { const lv = save.wlv[k] || 0; return `<button data-g="u:${k}" class="${lv >= 3 || save.scrap < RESTRING ? 'no' : ''}">${lv >= 3 ? 'Fully restrung · +36%' : `Restring ${'◆'.repeat(lv)}${'◇'.repeat(3 - lv)} · ${RESTRING} ⚙`}</button>`; })() : ''}</div>`;
  }).join('');
  $('gearL').innerHTML = Object.entries(LAYERS).map(([k, L]) => {
    const own = save.layers.includes(k), on = curLayer() === k, can = own || (L.req ? L.req() : save.embers >= L.cost);
    return `<div class="up${on ? ' eq' : ''}"><h4>${L.n}</h4><small>the ${L.layer} layer</small><p class="wd">${L.d}</p>${!own && L.req && !L.req() ? `<span class="req">${L.how}</span>` : ''}<button data-g="l:${k}" class="${can ? '' : 'no'}">${on ? 'Ready' : own ? 'Use this one' : L.req ? (L.req() ? 'Take it' : 'Locked') : `Unlock · ${L.cost} tones`}</button></div>`;
  }).join('');
  $('gearK').innerHTML = Object.entries(CHARMS).map(([k, C]) => {
    const got = C.got(), on = save.charm === k;
    return `<div class="up${on ? ' eq' : ''}"><h4>${got ? C.n : '? ? ?'}</h4><small>${got ? C.d : 'not found yet'}</small>${got ? '' : `<span class="req">${typeof C.how === 'function' ? C.how() : C.how}</span>`}<button data-g="k:${k}" class="${got ? '' : 'no'}">${on ? 'Carrying it' : got ? 'Carry it' : 'Locked'}</button></div>`;
  }).join('');
  $('gearC').innerHTML = Object.entries(COATS).map(([k, C]) => {
    const own = save.coats.includes(k), on = save.coat === k, rq = COAT_REQ[k], can = own || rq.ok(), sw = `background:rgb(${C.coat.map(v => Math.round(Math.min(1, v * 1.6) * 255)).join(',')})`, sw2 = `background:rgb(${C.cowl.map(v => Math.round(Math.min(1, v * 1.6) * 255)).join(',')})`;
    return `<div class="up coat${on ? ' eq' : ''}"><h4><i style="${sw}"></i><i style="${sw2}"></i>${C.n}</h4><small>${C.s}</small>${!own && rq.txt ? `<span class="req">${rq.txt()}</span>` : ''}<button data-g="c:${k}" class="${can ? '' : 'no'}">${on ? 'Wearing it' : own ? 'Wear it' : can ? (rq.cost ? `Take it · ${rq.cost} ⚙` : 'Take it') : 'Locked'}</button></div>`;
  }).join('');
  for (const b of $('gear').querySelectorAll('[data-g]')) { b.onclick = () => gearPick(b.dataset.g); if (b.dataset.g === foc) b.focus(); }
}
function gearPick(id) {
  const [t, k] = id.split(':');
  if (t === 'u') {
    const lv = save.wlv[k] || 0; if (lv >= 3 || save.scrap < RESTRING) { S.ui('no'); rum(80, .2, 0); return; }
    save.scrap -= RESTRING; save.wlv[k] = lv + 1; store(); S.ui('buy'); rum(120, .2, .5); hubStats(); renderGear(`${WEAPONS[k].n}, restrung. Hits ${12 * (lv + 1)}% harder.`); return;
  }
  if (t === 'l') {
    const L = LAYERS[k];
    if (!save.layers.includes(k)) { if (L.req ? !L.req() : save.embers < L.cost) { S.ui('no'); rum(80, .2, 0); return; } if (!L.req) save.embers -= L.cost; save.layers.push(k); S.ui('buy'); rum(120, .2, .5); }
    else S.ui('ok');
    save.layer = k; store(); hubStats(); glyphs(); jUnlock('ly_' + k); renderGear(`${L.n}. The ${L.layer} layer is yours to use.`); return;
  }
  if (t === 'k') {
    const C = CHARMS[k]; if (!C.got()) { S.ui('no'); rum(80, .2, 0); return; }
    save.charm = save.charm === k ? null : k; store(); S.ui('ok'); renderGear(save.charm ? `${C.n}. ${C.d}` : 'Nothing in your pocket.'); return;
  }
  if (t === 'w') {
    const W = WEAPONS[k];
    if (!save.gear.includes(k)) { if (W.gift || save.embers < W.cost) { S.ui('no'); rum(80, .2, 0); return; } save.embers -= W.cost; save.gear.push(k); S.ui('buy'); rum(120, .2, .5); }
    else S.ui('ok');
    save.weapon = k; store(); pa.setWeapon(k); jUnlock('w_' + k); hubStats(); renderGear(`${W.n}. ${k === 'mic' ? 'Keep them at arm\'s length, then spin.' : k === 'cym' ? 'Stay close, and keep raking.' : k === 'bass' ? 'Heavy. Make every swing count.' : k === 'horns' ? 'Kesh\'s antlers. The Cantors feel these.' : 'The Torch. Three swings and a slam.'}`);
    return;
  }
  const rq = COAT_REQ[k];
  if (!save.coats.includes(k)) { if (!rq.ok()) { S.ui('no'); rum(80, .2, 0); return; } if (rq.cost) save.scrap -= rq.cost; save.coats.push(k); S.ui('buy'); }
  else S.ui('ok');
  if (save.coat !== k) { save.coat = k; store(); dressOde(); }
  store(); hubStats(); renderGear(`${COATS[k].n}. It suits you.`);
}
// a new coat means building Ode again: swap the body in place, keep where they stand
// the coat carries a burn for each Cantor silenced: Orsolo, Vell, Mereth, Hollis
function burnsN() { return (save.wins ? 1 : 0) + (save.guards && save.guards.e ? 1 : 0) + (save.guards && save.guards.m ? 1 : 0) + (save.guards && save.guards.c ? 1 : 0) + (save.guards && save.guards.i ? 1 : 0) + (save.guards && save.guards.a ? 1 : 0) + (save.ends ? 1 : 0); }
let dressing = false;
async function dressOde(quiet) {
  if (dressing || !BUILT.ode) return; dressing = true;
  Object.assign(ODE_LOOK, COATS[save.coat] || COATS.rust); ODE_LOOK.burns = burnsN();
  try {
    const b = await buildCharacter(CAST[0], () => { }, 1, { shadowHull: 2, head: touch || O.q < 2 ? 1.25 : 1 }); BUILT.ode = b;
    const old = pa, n = spawnActor('ode'); n.x = old.x; n.z = old.z; n.yaw = old.yaw; removeActor(old); pa = n; pa.hero = true; pa.autoGrip = true; pa.setWeapon(weapon());
    if (!quiet) { burst(pa.x, 1, pa.z, 30, C_TEAL, 3, 2, .6); S.pickup('scrap'); }
  } catch (e) { console.error(e); }
  dressing = false;
}
$('gBack').onclick = () => { S.ui('back'); show('hub'); };
// the tape deck by the radio: every tape found, played back as a transcript over the hiss
let tapeSel = null, tapeT = 0;
function openTapes() { back = 'hub'; show('tapes'); if (!tapeSel || !save.tapes.includes(tapeSel)) tapeSel = save.tapes[save.tapes.length - 1] || null; renderTapes();  renderReel(); }
function renderTapes() {
  const got = TAPES.filter(t => save.tapes.includes(t.id)).length; $('tapeCount').textContent = `${got} of ${TAPES.length}`;
  $('tapeList').innerHTML = TAPES.map((t, i) => { const own = save.tapes.includes(t.id); return `<button data-t="${t.id}" class="${own ? '' : 'lk'}${t.id === tapeSel ? ' on' : ''}"><span class="n">0${i + 1}</span>${own ? t.n : '? ? ?'}<small>${own ? t.when : t.d === 5 ? 'behind the gate' : t.d ? DIST[t.d].name.toLowerCase() : 'at camp, once you have the rest'}</small></button>`; }).join('');
  $('tapeList').querySelectorAll('button').forEach(b => b.onclick = () => { if (!save.tapes.includes(b.dataset.t)) { S.ui('no'); return; } tapeSel = b.dataset.t; S.tape(); renderTapes(); });
  const t = TAPES.find(x => x.id === tapeSel);
  $('tapeBody').innerHTML = t ? `<h4>${t.n}</h4><em>${t.when}</em>` + t.lines.map(([w, l]) => w ? `<p><b>${w}</b>${l}</p>` : `<p class="sfx">${l}</p>`).join('') : '<p class="sfx">The deck is empty. Calder says the tapes are still in Halcyon: in drawers, under floors, in the hands of the Stilled.</p>';
}
$('tBack').onclick = () => { S.ui('back'); show('hub'); };
// the reel: every vision there is, seen or not yet, to watch again from camp
const REEL_WHEN = { warden: 'after a Warden', cantor: 'after a Cantor', gate: 'past the gate' };
function renderReel() {
  const seen = save.visions || [], whenOf = k => { for (const w in VISION_FOR) if (VISION_FOR[w].includes(k)) return REEL_WHEN[w]; return 'somewhere in a run'; };
  $('reelCount').textContent = `${VISION_KEYS.filter(k => seen.includes(k)).length} of ${VISION_KEYS.length} seen`;
  $('reelList').innerHTML = VISION_KEYS.map(k => { const I = VISION_INFO[k], s = seen.includes(k); return `<button data-v="${k}" class="${s ? '' : 'nw'}">${I.title}<small>${s ? I.line : 'not seen yet · ' + whenOf(k)}</small></button>`; }).join('');
  $('reelList').querySelectorAll('button').forEach(b => b.onclick = () => { if (!pa) return; S.ui('ok'); show('hub'); startVision(b.dataset.v, () => openTapes()); });
}
// the shelf: what the Stilled were carrying
function openShelf() { back = 'hub'; show('shelf'); renderShelf(); }
function renderShelf() {
  $('shelfCount').textContent = `${save.lost.length} of ${LOST.length}`;
  $('shelfList').innerHTML = LOST.map(L => { const own = save.lost.includes(L.id); return `<div class="up${own ? '' : ' lk'}"><h4>${own ? L.n : '? ? ?'}</h4><small>${own ? L.s : 'still in Halcyon'}</small>${own ? `<p class="wd">${L.t}</p>` : ''}</div>`; }).join('')
    + `<div class="sh" style="grid-column:1/-1">Relics carried once · ${save.relics.length} of ${RELICS.length}</div>` + RELICS.map(R => { const own = save.relics.includes(R.id); return `<div class="up${own ? '' : ' lk'}"><h4>${own ? R.n : '? ? ?'}</h4><small>${own ? R.song : 'on a cairn, somewhere'}</small>${own ? `<p class="wd">${R.t}</p>` : ''}</div>`; }).join('');
}
$('shBack').onclick = () => { S.ui('back'); show('hub'); };
function campProj() { const P = CAMPW.proj; if (save.wins >= 1) save.proj.rules = true; if (P.ruleLines) P.ruleLines.forEach((m, i) => { const on = save.rules.includes(RULES[i].k); m.material.color.setHex(on ? 0xc9a8ff : 0x3a3640); m.scale.y = on ? 1.6 : 1; });
  const G = save.guards || {}, tiers = [save.runs >= 2, !!G.e, save.wins >= 1, !!G.m, (save.ends || 0) >= 1];
  tiers.forEach((on, i) => { P['set' + (i + 1)].visible = on; }); save.proj.settlers = tiers.some(Boolean); save.proj.tally = (save.woken || 0) > 0 || save.runs > 0;
  const rel = { e: !!G.e, k: save.wins >= 1, m: !!G.m, h: (save.ends || 0) >= 1, a: !!G.a, c: !!G.c, i: !!G.i }; save.proj.relics = Object.values(rel).some(Boolean); for (const k in rel) P.relic[k].visible = rel[k];
  P.relic.m.children[1].material.color.setHex(save.proj.relight ? 0x9ffcf2 : 0x2a2622); P.relic.e.position.y = save.proj.rehang ? 1.1 : .5;
  P.tallyM.forEach((t, i) => t.visible = i < Math.floor((save.woken || 0) / 5));
  { const far = save.furthest || 0; P.chartT.forEach((t, i) => t.material.color.setHex(i + 1 <= far ? (i === 4 || i === 8 ? 0xa24cff : 0x3fd6c8) : 0x3a3640)); }
  for (const k of ['lights', 'garden', 'dummy', 'stage', 'rack', 'tunnel', 'perch', 'rules', 'tally', 'relics', 'chart', 'tower', 'shrine']) P[k].visible = !!save.proj[k]; if (P.lost) LOST.forEach((L, i) => { if (P.lost[i]) P.lost[i].visible = save.lost.includes(L.id); }); if (P.deckLed) P.deckLed.visible = save.tapes.length > 0; }
// the practice dummy: strike it at camp to feel a weapon land
const dummy = { hitT: 0, hitA: 0, n: 0, cd: 0 };
function campStrike() {
  if (!save.proj.dummy || dummy.cd > 0 || talk || curScreen() !== 'hub') return; const D = CAMPW.proj.dummyG.position;
  if (Math.hypot(pa.x - D.x, pa.z - D.z) > 2.2) return;
  dummy.cd = .3; dummy.n = (dummy.n + 1) % 3; const n = dummy.n; pa.yaw = Math.atan2(D.x - pa.x, D.z - pa.z); S.swing(n);
  pa.onHit = () => {
    const big = n === 2, a = pa.yaw, w = weapon(); dummy.hitT = .3; dummy.hitA = a; dummy.big = big; if (w === 'rattle') arcFx(pa.x, pa.z, a, n); else if (w === 'mic') { if (big) spinFx(pa.x, pa.z); else jabFx(pa.x, pa.z, a, 2.75); } else { if (big) S.crash(1); else S.crash(.5); } starFx(D.x - Math.sin(a) * .25, 1.3, D.z - Math.cos(a) * .25, big); shards(D.x, 1.3, D.z, big ? 8 : 3, 2.5);
    S.hit(big, false); addShake(big ? .12 : .05); hitstop = big ? .07 : .035; texts.push({ x: D.x, y: 2.3, z: D.z, t: .9, s: String(Math.round(12 * (1 + save.dmgLv * .12) * (big ? 1.8 : 1))), c: '#f2eee0', big }); if (big) crackFx(D.x, D.z, .9);
  };
  const w = weapon(); if (w === 'rattle') pa.strike(n); else pa.play(w === 'mic' ? (n === 2 ? 'spin' : 'thrust') : (n === 2 ? 'fling' : 'clap'), { onHit: () => { pa.burst = 1; pa.onHit(); }, trail: true });
}
function dummyFrame(dt) {
  const g = CAMPW.proj.dummyG; if (!g) return; dummy.cd -= dt; dummy.hitT = Math.max(0, dummy.hitT - dt);
  const k = dummy.hitT / .3, w = Math.sin((1 - k) * 18) * k * (dummy.big ? .5 : .3); g.rotation.order = 'ZXY'; g.rotation.x = Math.cos(dummy.hitA) * w; g.rotation.z = -Math.sin(dummy.hitA) * w;
}
$('deadBtn').onclick = () => { S.ui('ok'); leaveEnd(); showHub(); };
$('winBtn').onclick = () => { S.ui('ok'); leaveEnd(); showHub(); };
// the map of Halcyon: where you are, where you have been
function openMap(from, tab) {
  back = from; if (from === 'play') { paused = true; joy = null; jx = jy = 0; mouse.down = false; for (const k in keys) keys[k] = 0; }
  S.ui('ok'); show('map'); setTab(tab || ledTab);
}
// the ledger: the map, what you carry, and Ode's journal. LB and RB (or Q and E) flip between them
const TABS = ['map', 'gifts', 'journal']; let ledTab = 'map';
function setTab(t, snd) {
  ledTab = t; if (snd) S.ui('move');
  $('ledTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  for (const k of TABS) $('pane' + k[0].toUpperCase() + k.slice(1)).classList.toggle('hidden', k !== t);
  if (t === 'map') renderMap(); else if (t === 'gifts') renderGifts(); else renderJournal();
  ledDots(); setTimeout(() => { const s = $('map'); if (!s.classList.contains('hidden')) { const f = focusables(s).find(e => !e.closest('#ledTabs') && e.id !== 'mBack') || $('mBack'); f.focus({ preventScroll: true }); } }, 30);
}
function cycleTab(d) { setTab(TABS[(TABS.indexOf(ledTab) + d + TABS.length) % TABS.length], true); }
$('ledTabs').querySelectorAll('button').forEach(b => b.onclick = () => setTab(b.dataset.tab, true));
function ledDots() { $('ledTabs').querySelector('[data-tab="journal"]').classList.toggle('new', save.jNew.length > 0); }
function closeMap() { S.ui('back'); if (back === 'play') { paused = false; show(null); } else show(back); }
$('mBack').onclick = closeMap;
function renderMap() {
  const inRun = run && (state === 'play' || state === 'boon'), far = Math.max(save.furthest, inRun ? run.room : 0, 1);
  const cols = [1, 2, 3, 4, 'g', 6, 7, 8, 's'].map(d => {
    const ks = []; for (let k = 1; k <= ROOMS; k++) if (d === 'g' ? ROUTE[k].boss && !ROUTE[k].final : d === 's' ? ROUTE[k].final : ROUTE[k].d === d) ks.push(k);
    const D = d === 'g' ? GATE : d === 's' ? SPIRE : DIST[d], known = ks[0] <= far, here = inRun && ks.includes(run.room);
    const nodes = ks.map(k => {
      const L = inRun && run.log.find(x => x.room === k), R = L && REWARD[L.reward];
      const cls = inRun && k === run.room ? 'now' : inRun && k < run.room ? 'done' : k <= far ? 'seen' : '';
      return `<span class="mn ${cls}${ROUTE[k].boss ? ' boss' : ''}"><i><b>${k}</b></i><em style="color:${R ? R.col : 'inherit'}">${R && !ROUTE[k].boss ? R.label : ''}</em></span>`;
    }).join('<s></s>');
    return `<div class="mcol${known ? '' : ' unk'}${here ? ' here' : ''}"><h5>${known ? D.name : '? ? ?'}</h5><div class="mnodes">${nodes}</div><p>${known ? (D.line || (d === 's' ? 'Hollis waits at the top of the city.' : 'Cantor Orsolo keeps the north gate.')) : 'Not reached yet.'}</p></div>`;
  });
  $('mapRoute').innerHTML = cols.join('<div class="mlink"></div>');
  const L = save.last, fd = save.furthest ? (ROUTE[save.furthest].final ? SPIRE : ROUTE[save.furthest].boss ? GATE : DIST[ROUTE[save.furthest].d]).name.toLowerCase() : '-';
  $('mapNow').textContent = inRun ? `You are here: room ${run.room} of ${ROOMS}, ${dname().toLowerCase()}.` : 'You are at the Static\'s fire, outside Halcyon. The salt arch leads back in.';
  $('mapRec').innerHTML = [[save.runs, 'escapes'], [save.wins, 'gates broken'], [save.furthest ? `${save.furthest}/${ROOMS}` : '-', 'furthest room'], [save.best, 'best chain']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')
    + `<p>${L ? L.won ? 'Last time: you broke the gate.' : L.quit ? `Last time: you walked out in ${L.where.toLowerCase()}.` : `Last time: silenced by ${L.cause} in ${L.where.toLowerCase()}.` : 'No escapes tried yet.'} Furthest: ${fd}.</p>`;
}
// settings
// a destructive button asks twice, on the button itself (pages in a frame can't open confirm dialogs)
function twice(el, ask) { if (el.dataset.arm && Date.now() - +el.dataset.arm < 3500) { delete el.dataset.arm; if (el.dataset.lbl) el.textContent = el.dataset.lbl; return true; }
  el.dataset.lbl = el.dataset.lbl || el.textContent; el.dataset.arm = Date.now(); el.textContent = ask; S.ui('no'); setTimeout(() => { if (el.dataset.arm) { delete el.dataset.arm; el.textContent = el.dataset.lbl; } }, 3500); return false; }
function openSettings(from) {
  back = from; show('settings'); renderSettings(); songsUI();
}
const unb = () => O.assist ? Math.min(.8, .2 + .02 * save.deaths) : 0; // Unbroken mode: sturdier every time you fall
function renderSettings() {
  const pct = v => Math.round(v * 100);
  for (const [id, k, f] of [['oSfx', 'sfx', pct], ['oMus', 'mus', pct], ['oShk', 'shk', pct], ['oFx', 'fx', pct], ['oRumV', 'rumV', pct], ['oDz', 'dz', pct]]) {
    const el = $(id), out = $(id === 'oRumV' ? 'oRumVV' : id + 'V'); el.value = O[k]; out.textContent = f(O[k]);
    el.oninput = () => { O[k] = +el.value; out.textContent = f(O[k]); if (k === 'shk') addShake(.15); pad.strength = O.rumV; pad.dz = O.dz; store(); };
    el.onchange = () => { if (k === 'sfx') S.ui('ok'); if (k === 'rumV') pad.rumble(220, .6, .6); };
  }
  for (const [id, k] of [['oAssist', 'assist'], ['oFps', 'fps'], ['oHints', 'hints'], ['oAim', 'aim']]) $(id).querySelectorAll('button').forEach(b => {
    const num = k === 'aim'; b.classList.toggle('on', +b.dataset.v === (num ? O[k] : O[k] ? 1 : 0));
    b.onclick = () => { O[k] = num ? +b.dataset.v : !!+b.dataset.v; if (k === 'hints' && O.hints) save.hints = []; store(); S.ui('move'); renderSettings(); };
  });
  for (const [id, k] of [['oTxt', 'txt'], ['oSpd', 'spd'], ['oFlash', 'flash'], ['oHc', 'hc'], ['oHold', 'hold'], ['oInst', 'inst'], ['oTbs', 'tbs'], ['oLeft', 'left']]) $(id).querySelectorAll('button').forEach(b => {
    b.classList.toggle('on', +b.dataset.v === +O[k]); b.onclick = () => { O[k] = +b.dataset.v; store(); applyA11y(); S.ui('move'); renderSettings(); };
  });
  $('oAssistN').textContent = O.assist ? `On: you take ${pct(unb())}% less damage. It grows a little every time you fall, up to 80%.` : `For when Halcyon is too much. You take ${pct(Math.min(.8, .2 + .02 * save.deaths))}% less damage, more each time you fall. Turn it off any time.`;
  $('oCtl').onclick = () => openControls('settings');
  $('oReports').onclick = () => { let all = []; try { all = JSON.parse(localStorage.getItem('unquiet-reports')) || []; } catch (e) { } copyText(all.length ? all.join('\n\n----\n\n') : 'No playtest reports yet.', $('oRepOk')); };
  $('oQ').querySelectorAll('button').forEach(b => { b.classList.toggle('on', +b.dataset.q === O.q); b.onclick = () => { O.q = +b.dataset.q; store(); dprCap = qCap(); echoQ(); resize(); S.ui('move'); renderSettings(); }; });
}
$('oBack').onclick = () => { S.ui('back'); show(back); };
$('oReset').onclick = () => { if (twice($('oReset'), 'Tap again: erase everything')) { Object.assign(save, { vesperSeen: false, dashLv: 0, embLv: 0, vesLv: 0, embers: 0, runs: 0, wins: 0, hpLv: 0, dmgLv: 0, forkLv: 0, best: 0, furthest: 0, deaths: 0, seen: [], last: null, hints: [], journal: [], jNew: [], scrap: 0, pages: [], proj: {}, gear: ['rattle'], weapon: 'rattle', coats: ['rust'], wlv: {}, charm: null, layers: ['encore'], layer: 'encore', tapes: [], lost: [], robe: 0, whet: 0 }); const recoat = save.coat !== 'rust'; save.coat = 'rust'; store(); hubStats(); campProj(); if (pa) pa.setWeapon('rattle'); if (recoat) dressOde(); } };
// pause
function setPause(v) {
  if (state !== 'play' && state !== 'boon') return; if (state === 'boon' && v) return;
  if (v && run) {
    const m = Math.floor((time - run.t0) / 60), sec = Math.floor((time - run.t0) % 60);
    $('pInfo').innerHTML = `<div><span>Where</span><b>${dname()}</b></div><div><span>Room</span><b>${run.room} / ${ROOMS}</b></div><div><span>Time</span><b>${m}:${String(sec).padStart(2, '0')}</b></div>`
      + `<div class="gifts">${run.boons.length ? run.boons.map(n => `<span title="${n}"><svg viewBox="0 0 24 24">${icon(n)}</svg>${n}</span>`).join('') : '<em>No gifts yet</em>'}</div>`;
  }
  if (v !== paused) S.pause(v);
  paused = v; show(v ? 'pause' : null); if (v) { joy = null; jx = jy = 0; mouse.down = false; for (const k in keys) keys[k] = 0; }
}
$('pBtn').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); setPause(true); });
$('pRes').onclick = () => setPause(false); $('pSet').onclick = () => openSettings('pause'); $('pMap').onclick = () => openMap('pause'); $('pCtl').onclick = () => openControls('pause'); $('pGuide').onclick = () => openGuide('pause');
$('pQuit').onclick = () => { paused = false; show(null); die(true); };
addEventListener('blur', () => { if (state === 'play' && !paused && !curScreen()) setPause(true); });

/* ---------- run ---------- */
function newRun() {
  run = { room: 0, kills: 0, embers: 0, rules: save.rules.slice(), xp0: save.xp || 0, far0: save.furthest || 0 };
  pl = { r: .34, maxhp: 100 + save.hpLv * 15, hp: 0, dmg: 12 * (1 + save.dmgLv * .12), spd: 4.3, face: Math.PI * 1.25,
    dashCh: 2, dashMax: 2, dashCd: 0, dashCdMax: .6 * (1 - .06 * (save.dashLv || 0)), inv: 0, atkT: 0, atkCd: 0, combo: 0, comboT: 0, swing: 0, buf: 0,
    flareCd: 0, flareMax: 7 * (1 - .08 * save.forkLv), dsT: 0, nch: null, nchSrc: null, obCd: 0, nextCrit: 0, critNow: false, move: 'slash', lyCd: 0, lyMax: 1, encore: 0, slip: 0, shade: 0, glazeT: 0, spCh: 2, spMax: 2, spCd: 0, spCdMax: 3.2, spDmg: 1, loud: 0, dr: 0, aimPad: null, crit: 0, leech: 0, hurt: 0,
    ward: 1, kindle: 0, brand: 0, flareR: 1, arc: 0, wind: 0, emb: 1 + .08 * (save.embLv || 0), skin: false, skinUp: false, lungeM: 1, dashHit: 0, chill: false, vg: 0, vgain: 1, vdur: 10, vdmg: 1, vburn: false, vstart: 0, pull: null, glz: 0, comet: 0, lastDash: -9 };
  pl.relic = {}; run.relics = []; pl.hp = pl.maxhp; state = 'play'; run.t0 = time; run.log = []; run.boons = []; run.dmgBy = {}; run.fps = []; run.cause = ''; run.best = 0; comboN = 0; hpLagV = 1;
  $('hud').classList.remove('hidden'); if (touch) $('tb').classList.remove('hidden');
  $('dashP').innerHTML = ''; $('sparkP').innerHTML = ''; clearSparks();
  if (save.proj.relight) { pl.maxhp += 15; pl.hp = pl.maxhp; } if (songDone('k')) pl.flareMax *= .85; if (songDone('l')) pl.maxhp += 10; if (save.rules.length) setTimeout(() => verse('k_rules'), 2500); for (let q = 2; q <= rank(); q++) rankPerk(q); pl.hp = pl.maxhp; pl.dashCh = pl.dashMax; if (save.proj.rehang) pl.vstart = Math.max(pl.vstart || 0, .25);
  const inner = save.proj.tunnel && save.startInner && save.wins >= 1; run.room = inner ? 5 : 0; planHappenings(); enterRoom(inner ? 6 : 1);
  if (run.rules.length) setTimeout(() => { if (run && state === 'play') stamp(`Under ${run.rules.length} rule${run.rules.length > 1 ? 's' : ''}`); }, inner ? 2600 : 1400);
  if (inner) { const P = BOONS.filter(x => x.n !== 'Calder\'s Fire' && x.n !== 'Kindled Heart'); for (let i = 0; i < 2; i++) { const b = P[ri(P.length)]; b.f(1); run.boons.push(b.n); } setTimeout(() => stamp('Up through the tunnel: two gifts'), 900); }
  if (save.runs > 0) { hint('spark'); hint('layer'); } if (save.runs > 1) hint('fullvol');
  if (CHARMS[save.charm] && CHARMS[save.charm].got()) { CHARMS[save.charm].f(); pl.hp = pl.maxhp; }
  if (save.proj.rack) { const P = BOONS.filter(x => x.n !== 'Calder\'s Fire' && x.n !== 'Kindled Heart'), b = P[ri(P.length)]; b.f(1); run.boons.push(b.n); setTimeout(() => stamp(`Pell's spare gift: ${b.n}`), 900); }
}
function clearRoom() { bannerQ = [];
  clearSmoke(); clearBossFx(); clearTrouble(); clearHappen(); ents.forEach(e => { dropTm(e); clearLines(e); if (e.tl) { scene.remove(e.tl); e.tl = null; } if (e.halo) scene.remove(e.halo); if (e.tmR) scene.remove(e.tmR); if (e.wm) { scene.remove(e.wm); e.wm = null; } removeActor(e.a); }); ents = []; shots.forEach(s => { scene.remove(s.m); scene.remove(s.h); }); shots = [];
  drips.forEach(d => { scene.remove(d.m); scene.remove(d.blob); }); drips = []; clearPicks(); clearSparks(); clearDiscs(); clearFires(); clearGhosts(); clearStones(); clearMeet(); clearStrings(); clearCairn(); if (pl) { pl.pull = null; pl.cling = null; if (tether) tether.visible = false; } obSlow = 0; if (pl) pl.nch = null; encQ = []; if (pl) { pl.encore = 0; pl.slip = 0; pl.shade = 0; } if (pa) { pa.spread = 0; pa.sink = 0; pa.layers.identity = true; }
  tele.forEach(t => scene.remove(t.m)); tele = []; rings.forEach(r => scene.remove(r.m)); rings = []; parts = []; texts = [];
  if (roomG) scene.remove(roomG); roomG = null; sceneT = null; room = { pillars: [], boxes: [], pools: [], bells: [] }; boss = null; door = false;
}
/* arriving in a district: a short letterboxed shot. The camera starts wide over the room and comes down onto Ode while
   Calder talks over the radio. The first visit to a district runs longer; any strike, use or skip ends it */
const RADIO = {
  1: ["Market's gone quiet. Quiet's the problem. Make them hear you.", 'Stalls are still up. Nobody sells anything here, they just stand by them.'],
  2: ["The stair goes up further than it looks. Don't stand in the dark water, Ode, it drinks.", 'Count the steps if it helps. Something else in there is counting too.'],
  3: ['Bellyard. Every bell in Halcyon gets cast here. Ring one at the wrong time and see what wakes.', "They've hung new bells since last night. That's Vell, showing off."],
  4: ['The halls listen. Talk low, hit hard, keep moving.', "Pell swears the walls in there have ears. Pell's usually right about walls."],
  6: ["You're past the gate. Nobody's been this far in. Lamp's still lit behind you.", "Glazeworks. That's where the white comes from. Don't breathe it."],
  7: ['The Garden. Every stone in there was somebody once. Mereth tends them.', 'Mind where you step. Some of the stones are only sleeping.'],
  8: ['The Seven Seats. The Cantors sit here when they meet. Count the empty ones.', "Hollis is above you now. You're close, Ode. Don't you dare stop."]
};
let arrive = null;
function startArrive(D, d) {
  save.seenD = save.seenD || []; const first = !save.seenD.includes(d); if (first) { save.seenD.push(d); store(); }
  const L = RADIO[d] || ['Keep the light up.']; arrive = { t: 0, T: first ? 4 : 2.6 };
  const el = $('arrive'); el.querySelector('i').textContent = d >= 6 ? 'Past the gate · the inner city' : `District ${d} of Halcyon`;
  el.querySelector('b').textContent = D.name.replace('THE ', ''); el.querySelector('em').textContent = D.line;
  el.querySelector('small').innerHTML = `<span>Calder, on the radio</span>"${first || L.length < 2 ? L[0] : L[1 + (save.runs || 0) % (L.length - 1)]}"`;
  el.style.opacity = 0; document.body.classList.add('cine'); banner = null;
  camT.set(0, .9, -3); zoom = 7.4; waveT = Math.max(waveT, arrive.T + .5); if (sceneT) sceneT.t += arrive.T; S.toll(.7); rum(200, .2, .3);
}
function skipArrive() { if (arrive) arrive.t = Math.max(arrive.t, arrive.T - .35); }
function arriveFrame(dt) {
  if (!arrive) return; arrive.t += dt; const u = arrive.t / arrive.T;
  $('arrive').style.opacity = Math.min(1, Math.max(0, (arrive.t - .35) / .5)) * Math.min(1, Math.max(0, (arrive.T - arrive.t) / .4));
  if (u >= 1) { arrive = null; $('arrive').style.opacity = 0; waveT = Math.min(waveT, .5); if (!talk && !boss) document.body.classList.remove('cine'); }
}
function enterRoom(k, reward, ch) {
  arrive = null; $('arrive').style.opacity = 0;
  for (const h of hintQ) { const i = save.hints.indexOf(h); if (i >= 0) save.hints.splice(i, 1); } hintQ = hintQ.filter(h => h.startsWith('pg')); // hints about the last room are stale now
  clearRoom(); run.room = k; run.ch = ch || 'street'; bossesAhead(); clearT = -1; wipeT = .7; document.body.classList.remove('cine'); run.reward = reward || 'gift'; run.roomT0 = time; run.roomDmg = 0; run.bleedTry = 0;
  $('rooms').innerHTML = Array.from({ length: ROOMS }, (_, i) => `<i class="${i + 1 < k ? 'done' : i + 1 === k ? 'now' : ''}${i + 1 === ROOMS ? ' boss' : ''}"></i>`).join('');
  pa.x = 0; pa.z = HN - 1.3; pa.yaw = Math.PI * 1.25; pa.vx = pa.vz = 0; pl.face = pa.yaw; pa.slots = []; pl.readyT = 1; pl.flairT = 0; pa.idleT = -4;
  { const d = dk(); if (run.lastDk != null && d !== run.lastDk && !sp0boss()) { const k = VISION_FOR.district.find(x => !(save.visions || []).includes(x)); if (k) visionQ = { k, t: .5 }; } run.lastDk = d; } // a new district: the stair up to it, once
  const sp = spec(), D = dist0();
  floorMat.uniforms.uTint.value.setRGB(...D.floor); wallMat.uniforms.uTint.value.setRGB(...D.wall); G.uDist.value = dk();
  room = buildRoom({ envU, surfMat, attrs, flat, basic, discGeo, ringGeo, wallMat, mesh: (g, m, x, y, z, parent) => mesh(g, m, x, y, z, parent) }, sp.final ? { lay: 'spire', d: 9, fit: 1, lastPlan: run.lastPlan, plan: window.__plan } : sp.boss ? { lay: 'gate', fit: 1, lastPlan: run.lastPlan, plan: window.__plan } : run.ch === 'guardian' ? { lay: (GUARD[sp.d] || GUARD[3]).lay, d: sp.d, fit: 1, lastPlan: run.lastPlan, plan: window.__plan } : run.ch === 'hall' ? { ...sp, hall: 1, lastPlan: run.lastPlan, plan: window.__plan } : { lay: 'street', d: sp.d, v: (run.lastV = ((run.lastV ?? ri(5)) + 1 + ri(4)) % 5), seed: ri(1e6), lastPlan: run.lastPlan, plan: window.__plan });
  if (room.planName) run.lastPlan = room.planName;
  roomG = room.g; scene.add(roomG);
  if (!sp.boss) { jUnlock('d' + sp.d); if (run.ch === 'hall') { maybePage(sp.d); maybeTape(sp.d); } lore('lo_d' + sp.d); } else lore(sp.final ? 'lo_spire' : 'lo_gate'); if (sp.d >= 6 && !sp.boss && ROUTE[k - 1] && ROUTE[k - 1].boss) lore('lo_inner');
  if (pl) { pl.skinUp = pl.skin; pl.vg = Math.max(pl.vg, pl.vstart); } run.pullT = 7;
  if (k === 2) lore('lo_hum'); if (k === 3) lore('lo_tags'); if (save.runs > 0) lore('lo_echo'); if (room.pools.length) hint('pool'); if (room.bells.length) hint('bell');
  for (const d of DOORS) { d.reward = null; d.icon.visible = false; d.shut = false; }
  if (!sp.boss && run.ch !== 'guardian') {
    const W0 = run.ch === 'hall' ? sp.waves.slice(2) : run.ch === 'warden' ? [['W']] : sp.waves.slice(0, 2);
    waves = W0.map(w => rule('gather') && w[0] !== 'W' ? [...w, 'f'] : w.slice()); waveI = 0; waveT = 1.2;
    if (k === 1) { const t = pickTalk('ode', tctx(), save.seen); if (t && t.id) sceneT = { t: .7, who: 'ode' }; }
    const firstEver = save.runs === 0 && k === 1; if (firstEver) tut = { step: 0, t: 0, mv: 0, hits: 0 }; else tut = null;
    if (run.reward === 'rest') { waves = []; clearT = 1.1; room.calm = 1; room.rest = 1; }
    setTrouble(); setHappen(); maybeCairn(); signalDrop();
    const first = run.ch === 'street'; if (run.reward === 'rest') { showBanner('', 'A quiet room. Somebody kept a lamp lit here.'); } else if (run.ch === 'warden') { const Wd = WARDENS[sp.d] || WARDENS[1]; showBanner(Wd.n, Wd.line); } else if (first) startArrive(D, sp.d); else showBanner('', worldLine(sp.d) || ['', 'Deeper into the market.', 'Further up the stair.', 'The bells are louder here.', 'Into the halls proper.', '', 'The heart of the Glazeworks.', 'The middle of the Garden.', 'The council floor.'][sp.d] || '');
  } else {
    const fin = !!sp.final, Gd = run.ch === 'guardian' ? GUARD[sp.d] || GUARD[3] : null; banner = null; tut = null;
    sceneT = Gd ? null : { t: 1.5, who: fin ? 'hollis' : 'orsolo', then: () => { if (boss && boss.st === 'intro') boss.stT = Math.min(boss.stT, .6); document.body.classList.remove('cine'); } };
    waves = []; waveI = 0; const e = mkEnemy(Gd ? Gd.t : fin ? 'h' : 'k', 0, -3); e.st = 'intro'; e.stT = Gd ? 3.2 : 2.8; ents.push(e); boss = e; if (Gd) jUnlock(GNAME[Gd.t]);
    $('boss').classList.remove('one'); $('boss').querySelector('.nm').textContent = Gd ? Gd.n : fin ? 'HOLLIS' : 'CANTOR ORSOLO'; $('boss').querySelector('.tt').textContent = Gd ? Gd.tt : fin ? 'The First Cantor' : 'Keeper of the north gate';
    $('bossIntro').innerHTML = Gd ? `<i>${Gd.i}</i><b>${Gd.n.replace('CANTOR ', '')}</b><em>${Gd.q}</em>` : fin ? '<i>the first of the seven cantors</i><b>HOLLIS</b><em>"Be still, Ode. I have been waiting such a long time."</em>' : '<i>the second of the seven cantors</i><b>ORSOLO</b><em>"Hush now, Ode. You were always coming home."</em>';
    document.body.classList.add('cine'); const bi = $('bossIntro'); bi.classList.remove('go'); void bi.offsetWidth; bi.classList.add('go'); S.toll(1.3); S.ring(); rum(500, .5, .2);
  }
  // like Asphodel's traps, the room wakes in stages: some hazards are live from the first wave, the rest stir as each wave falls
  { const top = Math.min(2, Math.max(0, waves.length - 1)), HZ = [...room.bells, ...room.vents, ...room.ears, ...room.graves]; HZ.forEach((h, i) => { h.lv = top ? i % (top + 1) : 0; }); room.wake = 0; }
  run.log.push({ room: k, ch: run.ch, where: D.name, reward: run.reward, t: 0, dmg: 0 });
}
// after a room is cleared: pay out what its door promised, then offer the next two doors
/* ---------- pickups: what the room leaves behind, glints from the fallen, letters ---------- */
let picks = [], orbs = [];
const pickGlow = new THREE.CircleGeometry(1, 32), beamGeo = new THREE.CylinderGeometry(.35, .5, 4, 16, 1, true);
// a random point on open floor: inside the chamber's outline and clear of anything solid
function floorPt(m, r = .8) { for (let k = 0; k < 40; k++) { const x = rnd(-HN + m, HN - m), z = rnd(-HN + m, HN - m); if (clearAt(room, x, z, r)) return [x, z]; } return [rnd(-2, 2), rnd(-2, 2)]; }
function freeSpot(x0, z0, r = .9) { for (let k = 0; k < 60; k++) { const a = k * 2.4, d = k * .12, x = clamp(x0 + Math.cos(a) * d, -HN + 1, HN - 1), z = clamp(z0 + Math.sin(a) * d, -HN + 1, HN - 2); if (clearAt(room, x, z, r)) return [x, z]; } return [x0, z0]; }
function spawnPick(kind, x, z, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const col = o.col || (REWARD[kind] ? REWARD[kind].col : '#3fd6c8'), c3 = new THREE.Color(col);
  const glow = new THREE.Mesh(pickGlow, basic(c3, .3, true)); glow.rotation.x = -Math.PI / 2; glow.position.y = .03; glow.scale.setScalar(o.small ? .4 : .9); g.add(glow);
  if (!o.small) { const bm = new THREE.Mesh(beamGeo, basic(c3, .12, true)); bm.position.y = 2; g.add(bm); }
  let icon;
  if (o.tex) { icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: o.tex, transparent: true, depthWrite: false })); icon.scale.set(o.sx || .8, o.sy || 1, 1); }
  else if (REWARD[kind]) { icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: rewardTex(kind), transparent: true, depthWrite: false })); icon.scale.set(1, 1.25, 1); }
  else { icon = new THREE.Mesh(new THREE.OctahedronGeometry(.16), basic(c3, .95, true)); }
  icon.position.y = 1.1; icon.renderOrder = 5; g.add(icon);
  const p = { kind, x, z, g, icon, glow, t: 0, r: o.small ? .7 : 1, on: o.on }; picks.push(p); return p;
}
function pickFrame(dt) {
  for (const p of picks) {
    p.t += dt; p.icon.position.y = (p.r < 1 ? .55 : 1.1) + Math.sin(p.t * 3) * .1; if (p.icon.isMesh) p.icon.rotation.y += dt * 3;
    p.glow.material.opacity = .22 + .12 * Math.sin(p.t * 4);
    if (state === 'play' && !paused && !talk && p.t > .4 && Math.hypot(pa.x - p.x, pa.z - p.z) < p.r) { p.done = true; scene.remove(p.g); burst(p.x, 1, p.z, 20, C_YEL, 2.5, 3, .6); p.on(); }
  }
  picks = picks.filter(p => !p.done);
  // glints from the fallen: they pop out, then fly to Ode
  for (const o of orbs) {
    o.t += dt; const m = o.m;
    if (o.t < .45) { o.vy -= 9 * dt; m.position.x += o.vx * dt; m.position.y = Math.max(.25, m.position.y + o.vy * dt); m.position.z += o.vz * dt; }
    else { const dx = pa.x - m.position.x, dy = 1 - m.position.y, dz = pa.z - m.position.z, d = Math.hypot(dx, dy, dz), sp = 4 + (o.t - .45) * 22;
      if (d < .35 || o.t > 3) { o.done = true; scene.remove(m); run.embers += 1 + (Math.random() < pl.emb - 1 ? 1 : 0); S.orb(orbN++); } else { m.position.x += dx / d * sp * dt; m.position.y += dy / d * sp * dt; m.position.z += dz / d * sp * dt; } }
  }
  orbs = orbs.filter(o => !o.done);
}
let orbN = 0, orbT = 0;
const orbMat = basic(0x8ff0e6, .95, true);
// a falling drop of glaze: lit and glossy like the porcelain it turns people into
const dripGeo = attrs(new THREE.SphereGeometry(.13, 18, 14), 6), dripMat = surfMat(envU(), [.86, .84, .8]);
function dropOrbs(x, z, n) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(orbGeo, orbMat); m.scale.setScalar(.55); m.position.set(x, 1, z); scene.add(m); const a = Math.random() * 6.283, s = rnd(1, 2.6); orbs.push({ m, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rnd(2, 4), t: 0 }); } }
function clearPicks() { for (const p of picks) scene.remove(p.g); picks = []; for (const o of orbs) { scene.remove(o.m); if (run && state === 'play') run.embers += 1; } orbs = []; }
// the room's reward waits in the middle of the room: walk into it to take it. The doors open after
function dropReward() {
  const [x, z] = freeSpot(0, 0), r = run.reward;
  if (r === 'meet') { spawnMeet(x, z); hint('meet'); return; }
  if (r === 'rest') { spawnPick('rest', x, z, { on: () => { payReward(); } }); return; }
  spawnPick(r, x, z, { on: () => { payReward(); } }); showBanner('', 'The Static left something. Take it.'); hint('reward');
}
// a letter: Ode's own words from an earlier waking, or a lampbearer's, hidden where the next Ode would find them
const pageTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 80; const g = c.getContext('2d'); g.fillStyle = '#e6e0c8'; g.beginPath(); g.moveTo(4, 4); g.lineTo(60, 2); g.lineTo(58, 60); g.lineTo(50, 78); g.lineTo(6, 76); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(30,111,104,.9)'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(10, 14 + i * 8); g.lineTo(52 - (i % 3) * 7, 14 + i * 8); g.stroke(); } g.fillStyle = '#ffb347'; g.fillRect(4, 4, 56, 4); return new THREE.CanvasTexture(c); })();
function maybePage(d) {
  const left = PAGES.filter(p => p.d === d && !save.pages.includes(p.id)); if (!left.length || Math.random() > .5) return;
  const P = left[0], [x, z] = freeSpot(rnd(-HN + 2, HN - 2), rnd(-HN + 2, 1), .7);
  spawnPick('page', x, z, { tex: pageTex, sx: .55, sy: .7, col: '#ffb347', small: true, on: () => takePage(P) });
}
function maybeTape(d) {
  const T = TAPES.find(t => t.d === d && !save.tapes.includes(t.id)); if (!T || Math.random() > .3) return;
  const [x, z] = freeSpot(rnd(-HN + 2, HN - 2), rnd(-HN + 2, 2), .7); spawnPick('tape', x, z, { tex: tapeTex, sx: .6, sy: .4, col: '#e0473c', small: true, on: () => takeTape(T) });
}
function takeTape(T) { save.tapes.push(T.id); store(); S.pickup('page'); S.tape(); stamp(`Signal tape · ${T.n}`); rum(80, .1, .3); HINTS['tp' + T.id] = ['A signal tape', () => `<b>${T.n}</b>, ${T.when}. Play it on the deck by the radio at camp.`]; hint('tp' + T.id, true); }
function maybeLost(x, z) {
  const left = LOST.filter(L => !save.lost.includes(L.id)); if (!left.length || Math.random() > .06) return; const L = left[ri(left.length)];
  spawnPick('lost', x, z, { tex: lostTex, sx: .45, sy: .45, col: '#e6e0c8', small: true, on: () => { save.lost.push(L.id); store(); S.pickup('scrap'); stamp(`Lost thing · ${L.n}`); HINTS['lt' + L.id] = [L.n, () => `${L.s}. ${L.t} It goes on the shelf at camp.`]; hint('lt' + L.id, true); } });
}
// a cairn: three stones somebody stacked, a stub of candle, and a relic under a violet seal. The seal lifts when the room is
// quiet, and Ode lifts what is on it over his head until it goes to light. One run each; each one costs something
let cairn = null;
const C3 = { surfMat, envU, attrs, basic };
function maybeCairn() {
  if (!run || !pl || run.ch === 'warden' || run.ch === 'guardian' || spec().boss || run.reward === 'rest' || (run.cairns || 0) >= 2 || (happen && ['echo', 'lanterns'].includes(happen.k))) return; // one quiet-room moment at a time
  const left = RELICS.filter(R => !run.relics.includes(R.id)), force = window.__cairn; if (!left.length) return;
  if (!force && Math.random() > (run.ch === 'hall' ? .35 : .18)) return;
  const unseen = left.filter(R => !save.relics.includes(R.id)), from = unseen.length && Math.random() < .65 ? unseen : left;
  const R = force ? (RELICS.find(x => x.id === force) || left[0]) : from[ri(from.length)];
  let x = 0, z = 0; for (let k = 0; k < 14; k++) { [x, z] = floorPt(2.2, k < 10 ? 1.6 : 1); if (Math.hypot(x, z - (HN - 1.3)) > 3.5 && z > -HN + 2.5) break; } // room round it, so nothing tall stands in front of it
  const g = cairnMesh(C3); g.scale.setScalar(1.35); g.userData.top *= 1.35; g.position.set(x, 0, z); g.rotation.y = rnd(0, 6); scene.add(g);
  const r = relicMesh(R.id, C3); r.scale.setScalar(1.5); r.position.set(x, g.userData.top + .3, z); scene.add(r);
  cairn = { R, g, r, ring: flat(ringGeo, basic(0xa24cff, .4, true), x, z, 1.1), x, z, st: 0, t: 0 }; run.cairns = (run.cairns || 0) + 1;
  HINTS.cairn = HINTS.cairn || ['A cairn', () => 'Somebody who came before you set a relic down here, under a seal. Quiet the room and the seal lifts. A relic lasts one run, and every one of them costs you something.'];
  hint('cairn');
}
function clearCairn() { if (!cairn) return; scene.remove(cairn.g); scene.remove(cairn.r); scene.remove(cairn.ring); cairn = null; }
function cairnFrame(dt, playing) {
  const C = cairn; if (!C) return; C.t += dt; const u = C.g.userData, top = u.top;
  u.flame.scale.set(1, 1.7 + .35 * Math.sin(time * 11) * Math.sin(time * 3.7), 1);
  if (C.st === 0) { // sealed while anything in the room still moves
    C.r.position.y = top + .3 + Math.sin(time * 2) * .04; C.r.rotation.y += dt * .8; u.seal.material.opacity = .18 + .07 * Math.sin(time * 3); u.seal.rotation.y += dt * .4;
    if (room.calm && clearT < 0) { C.st = 1; C.T = 0; A.tone(990, .9, 'sine', .03, 660); burst(C.x, 1, C.z, 18, [.75, .55, 1], 1.5, 2, .6); C.ring.material.color.setHex(0x3fd6c8); showBanner('', `The seal on the cairn lifts. Something is waiting on it.`); }
    else if (playing && !C.told && Math.hypot(pa.x - C.x, pa.z - C.z) < 1) { C.told = 1; texts.push({ x: C.x, y: 1.6, z: C.z, t: 1.6, s: 'sealed until the room is quiet', c: '#c9a8ff', big: false }); }
  } else if (C.st === 1) { // the seal goes up like smoke; the relic turns, waiting
    C.T += dt; u.seal.material.opacity = Math.max(0, .22 - C.T * .25); u.seal.position.y += dt * .9; C.r.position.y = top + .38 + Math.sin(time * 2) * .05; C.r.rotation.y += dt * 1.3;
    if (playing && C.T > .5 && Math.hypot(pa.x - C.x, pa.z - C.z) < 1.05 && pa.dashT <= 0 && !talk) takeRelic(C);
  } else if (C.st === 2) { // Ode stoops, takes it in the left hand, holds it up over his head, and it goes to light
    C.T += dt; if (C.T < .3) { const k = Math.min(1, dt * 12); pa.x += (C.sx - pa.x) * k; pa.z += (C.sz - pa.z) * k; }
    const T = C.T, P = C.r.position, fx = Math.sin(pa.yaw), fz = Math.cos(pa.yaw), io = k => k * k * (3 - 2 * k);
    if (T < .4) { const k = io(T / .4); P.set(C.x + (pa.x + fx * .45 - C.x) * k, top + .38 + (.75 - top - .38) * k, C.z + (pa.z + fz * .45 - C.z) * k); }
    else if (T < .82) { const k = io((T - .4) / .42); P.set(pa.x + fx * (.45 - .3 * k), .75 + 1.65 * k, pa.z + fz * (.45 - .3 * k)); }
    else if (T < 1.4) { P.set(pa.x + fx * .15, 2.4 + Math.sin((T - .82) * 9) * .03, pa.z + fz * .15); C.r.rotation.y += dt * (3 + (T - .82) * 14); C.r.scale.setScalar(1.5 + (T - .82) * .8); if (Math.random() < dt * 30) burst(P.x, P.y, P.z, 1, C_TEAL, .6, .4, .5); }
    else if (!C.lit) { C.lit = 1; C.r.visible = false; litRelic(C); }
    if (T > 1.9) { C.st = 3; scene.remove(C.ring); }
  } else if (C.st === 3) u.flame.visible = Math.random() < .97; // the candle stays lit. Somebody else will come
}
function takeRelic(C) {
  verse('l_hands');
  { const dx = pa.x - C.x, dz = pa.z - C.z, d = Math.hypot(dx, dz) || 1; C.sx = C.x + dx / d * .9; C.sz = C.z + dz / d * .9; } // where he stands: arm's length from the stones
  C.st = 2; C.T = 0; pa.slots = []; pa.play('lift', { snap: true }); pl.face = Math.atan2(C.x - pa.x, C.z - pa.z); pa.yaw = pl.face; pl.atkT = 1.6; pl.atkCd = 1.6; pl.step = null; pa.vx = pa.vz = 0; pl.buf = 0;
  S.pickup('page'); rum(120, .2, .4); C.g.userData.seal.visible = false;
}
function litRelic(C) {
  const R = C.R; R.f(pl); run.relics.push(R.id); if (!save.relics.includes(R.id)) { save.relics.push(R.id); store(); }
  burst(pa.x, 2.4, pa.z, 40, C_TEAL, 3, 2, .9); burst(pa.x, 2.4, pa.z, 20, C_YEL, 2, 3, .7); starFx(pa.x, 2.4, pa.z, true, 0x9ffcf2); addRing(pa.x, pa.z, .3, 8, 2.6, 0, true);
  S.reward('mend'); A.music.stinger(1.2); hitstop = .06; stamp(`Relic · ${R.n}`); showBanner(R.n.toUpperCase(), `${R.t}  ${R.d}`); pl.flairT = 1.2; bark('relic', .8);
  HINTS['rl' + R.id] = [R.n, () => `${R.t}<br><b>${R.d}</b> It lasts this run. From a cairn; the song is ${R.song}.`];
}
// the Bell-ringer's Mallet: every fourth strike that lands rings, and the ring shoves everything near away
function malletRing(x, z) {
  addRing(x, z, .3, 10, 2.6, 0, true); S.toll(.55); addShake(.08); burst(x, 1.1, z, 14, [1, .85, .6], 2.5, 1.5, .5);
  for (const e of ents) { if (e.dying || e.hidden || e.st === 'intro') continue; const d = Math.hypot(e.a.x - x, e.a.z - z); if (d < 2.6) { const an = Math.atan2(e.a.x - x, e.a.z - z); hurtEnemy(e, pl.dmg * .35, Math.sin(an) * 6, Math.cos(an) * 6, false, true); if (!e.cant) e.stun = Math.max(e.stun, .35); } }
  texts.push({ x, y: 2.2, z, t: .8, s: 'ring', c: '#ffd48a', big: false });
}
// the Coat Button: once a run, the blow that would have put Ode down is taken by somebody in his coat
function echoTakes() {
  const g = new THREE.Group(), m = ghostMat(); m.uniforms.uCol.value.setRGB(.25, .9, .82); m.opacity = .5; const b = new THREE.Mesh(ghostBody, m), hd = new THREE.Mesh(ghostHead, m); b.position.y = .55; hd.position.y = 1.25; g.add(b, hd);
  const f = nearestFoe(pa.x, pa.z, null, 8), an = f ? Math.atan2(f.a.x - pa.x, f.a.z - pa.z) : pa.yaw; g.position.set(pa.x + Math.sin(an) * .6, 0, pa.z + Math.cos(an) * .6);
  addFx(g, 1.4, (o, k) => { m.opacity = .5 * (1 - k); o.position.y = k * .5; o.scale.set(1 + k * .4, 1 - k * .3, 1 + k * .4); });
  shards(g.position.x, 1, g.position.z, 18, 3.5); burst(g.position.x, 1, g.position.z, 40, C_TEAL, 3, 2.5, .9); S.shatter(); hitstop = .12; addShake(.2); obSlow = Math.max(obSlow, .9);
  for (const e of ents) if (!e.dying && !e.cant && dist(e.a, pa) < 3.5) e.stun = Math.max(e.stun, 1.2);
  showBanner('AN ECHO TAKES IT', 'Somebody in your coat steps in front of the blow and breaks instead of you. The button is gone.'); bark('button');
}
const tapeTex = (() => { const c = document.createElement('canvas'); c.width = 96; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#1b1b1e'; g.fillRect(2, 4, 92, 56); g.fillStyle = '#d9d0b8'; g.fillRect(10, 10, 76, 22); g.fillStyle = '#e0473c'; g.fillRect(10, 26, 76, 6);
  g.fillStyle = '#333'; g.fillRect(24, 38, 48, 16); for (const x of [34, 62]) { g.fillStyle = '#d9d0b8'; g.beginPath(); g.arc(x, 46, 6, 0, 6.3); g.fill(); g.fillStyle = '#1b1b1e'; g.beginPath(); g.arc(x, 46, 2.5, 0, 6.3); g.fill(); } return new THREE.CanvasTexture(c); })();
const lostTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.strokeStyle = '#e6e0c8'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 24, 0, 6.3); g.stroke(); g.fillStyle = '#e6e0c8'; g.font = '900 34px serif'; g.textAlign = 'center'; g.fillText('?', 32, 44); return new THREE.CanvasTexture(c); })();
function takePage(P) {
  save.pages.push(P.id); store(); jUnlock(P.id); verse('l_letters'); S.pickup('page'); stamp(`A letter · ${P.n}`); rum(80, .1, .3);
  HINTS['pg' + P.id] = [`${P.n}, from ${P.from}`, () => P.lines.join('<br>')]; hint('pg' + P.id, true);
}
function payReward() {
  const r = run.reward, depth = run.room;
  if (r === 'rest') { const n = Math.round(pl.maxhp * .35 * (rule('lamp') ? .5 : 1)), g = 4 + depth; pl.hp = Math.min(pl.maxhp, pl.hp + n); run.embers += g; stamp(`Rested +${n} · +${g} glints`); burst(pa.x, 1, pa.z, 30, C_YEL, 2, 3, .8); S.reward('mend'); A.music.stinger(1); openDoors(); return; }
  if (r === 'scrap') { const n = 1 + Math.floor(depth / 3); save.scrap += n; store(); stamp(`+${n} scrap`); S.pickup('scrap'); A.music.stinger(1); hint('scrap'); openDoors(); return; }
  if (r === 'tones') { const n = Math.round((6 + depth * 2) * pl.emb * (ROOMS <= 6 ? 2 : 1)); run.embers += n; stamp(`+${n} glints`); S.reward('tones'); hint('tones'); A.music.stinger(1); openDoors(); }
  else if (r === 'mend') { const n = Math.round(pl.maxhp * .4 * (rule('lamp') ? .5 : 1)); pl.hp = Math.min(pl.maxhp, pl.hp + n); stamp(`Mended +${n}`); burst(pa.x, 1, pa.z, 30, C_YEL, 2, 3, .8); S.reward('mend'); A.music.stinger(1); openDoors(); }
  else offerBoons();
}
function openDoors() {
  door = true; const inDist = !spec().boss && run.ch !== 'hall' && run.ch !== 'guardian', next = inDist ? null : ROUTE[run.room + 1], G0 = run.ch === 'hall' && !spec().boss ? GUARD[spec().d] : null;
  if (G0) { for (const d of DOORS) d.reward = 'guard'; }
  else if (next && next.boss) { for (const d of DOORS) d.reward = next.final ? 'spire' : 'gate'; }
  else { const pool = ['gift', 'meet', 'meet', 'gift', 'tones', 'mend', 'scrap'], a = pool[ri(pool.length)]; let b = pool[ri(pool.length)]; if (b === a) b = a === 'gift' || a === 'meet' ? (Math.random() < .5 ? 'tones' : 'mend') : 'meet'; DOORS[0].reward = a; DOORS[1].reward = b; run.restD = run.restD || {};
    if (run.ch === 'street' && !run.restD[spec().d] && Math.random() < .16) { DOORS[ri(2)].reward = 'rest'; run.restD[spec().d] = 1; }
    const one = spec().d <= 2 && run.room > 1 && !DOORS.some(d => d.reward === 'rest') && Math.random() < .3;
    if (one) DOORS[ri(2)].shut = true;
    else if (run.ch === 'street' && spec().d >= 1 && Math.random() < (spec().d === 1 ? .3 : .45)) DOORS[ri(2)].reward = 'warden'; }
  for (const d of DOORS) { d.icon.material.map = rewardTex(d.reward); d.icon.material.needsUpdate = true; d.icon.visible = true; }
  hint('doors');
  showBanner('', G0 ? `A Cantor keeps this district. Both doors lead to ${G0.n.replace('CANTOR ', '')}.` : next && next.final ? 'The top of the city. Both doors lead to Hollis.' : next && next.boss ? 'The gate is close. Both doors lead to Orsolo.' : DOORS.some(d => d.shut) ? 'One way on. The other door is sealed.' : DOORS.some(d => d.reward === 'rest') ? 'A lamp on one door: a quiet room, no fight.' : DOORS.some(d => d.reward === 'warden') ? 'A skull on one door: a Warden waits behind it.' : 'Two doors. Choose what waits beyond.');
}
// Wardens: one of a district's own, grown huge on the Cantors' attention. Behind a skull door, never on the main road.
const WARDENS = {
  1: { t: 'f', n: 'THE PORTER', tt: 'Warden of the Quiet Market', line: 'He carried the glaze cart thirty years. He never put it down.', esc: 'f' },
  2: { t: 'b', n: 'THE STAIR-KEEPER', tt: 'Warden of the Hushed Stair', line: 'It counts every step you climb, out loud, in a whisper.', esc: 'v' },
  3: { t: 'b', n: 'THE GREAT BELLWARDEN', tt: 'Warden of the Bellyard', line: 'The bell is its head now. It rings when it thinks.', esc: 'f' },
  4: { t: 'r', n: 'THE FIRST PENITENT', tt: 'Warden of the Listening Halls', line: 'The first to kneel. It has been sorry ever since.', esc: 'r' },
  6: { t: 'g', n: 'THE KILN MOTHER', tt: 'Warden of the Glazeworks', line: 'Everything she throws comes out of the fire finished.', esc: 'g' },
  7: { t: 'n', n: 'THE SEXTON', tt: 'Warden of the Honoured Garden', line: 'He keeps the stones lit. He would like you under one.', esc: 'f' },
  8: { t: 'b', n: 'THE USHER', tt: 'Warden of the Seven Seats', line: 'He shows everyone to their seat. Yours has been ready for years.', esc: 'n' }
};
// the Cantors who keep a district each: at the end of the Bellyard, and at the end of the Honoured Garden. Both doors lead to them.
const CANT = 'khemcia', GNAME = { a: 'aurel', e: 'vell', m: 'mereth', c: 'corra', i: 'ismay' };
const GUARD = {
  3: { t: 'e', n: 'CANTOR VELL', tt: 'The Ringer, keeper of the Bellyard', lay: 'belfry', i: 'the fourth of the seven cantors', q: '"Every bell in this yard is mine, Ode. Listen. They all know your name."' },
  4: { t: 'a', n: 'CANTOR AUREL', tt: 'The Listener, keeper of the Listening Halls', lay: 'ears', i: 'the third of the seven cantors', q: '"Shh. There you are. Your heart is so loud, Ode. It always was."' },
  6: { t: 'c', n: 'CANTOR CORRA', tt: 'Keeper of the Glazeworks', lay: 'kilnyard', i: 'the fifth of the seven cantors', q: '"Hold still, little cup. One more coat and you will never crack again."' },
  7: { t: 'm', n: 'CANTOR MERETH', tt: 'Keeper of the Honoured Garden', lay: 'tombs', i: 'the sixth of the seven cantors', q: '"Lie down, child. The stones are warm, and nobody will ever wake you."' },
  8: { t: 'i', n: 'CANTOR ISMAY', tt: 'The Teacher, keeper of the Seven Seats', lay: 'council', i: 'the seventh of the seven cantors', q: '"Sit up straight, Ode. You were my best pupil. You knew all seven by heart before you could walk."' }
};
let cantM = null;
function propCantor(a, t) { // Vell carries a hand bell and wears a yoke of small ones; Mereth carries a lantern on a staff
  if (!cantM) cantM = { bronze: surfMat(envU(), [.72, .5, .26]), dark: surfMat(envU(), [.2, .18, .16]), glow: basic(0xffc070, .9, true) };
  const g = new THREE.Group(); a.group.add(g);
  if (t === 'e') {
    const hb = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.08, .26, .42, 14, 1, true), 11), cantM.bronze); hb.position.set(.5, .9, .14); g.add(hb);
    const hd = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.03, .03, .3, 6), 10), cantM.dark); hd.position.set(.5, 1.25, .14); g.add(hd);
    for (let i = -1; i <= 1; i++) { const sb = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.05, .14, .22, 10, 1, true), 11), cantM.bronze); sb.position.set(i * .28, 2.05 - Math.abs(i) * .12, -.28); g.add(sb); }
    const yk = new THREE.Mesh(attrs(new THREE.BoxGeometry(.8, .06, .06), 10), cantM.dark); yk.position.set(0, 2.18, -.28); g.add(yk);
  } else {
    const pole = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.03, .035, 2.6, 6), 10), cantM.dark); pole.position.set(.5, 1.3, .1); g.add(pole);
    const arm = new THREE.Mesh(attrs(new THREE.BoxGeometry(.4, .04, .04), 10), cantM.dark); arm.position.set(.65, 2.55, .1); g.add(arm);
    const cage = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.13, .1, .3, 6), 11), cantM.bronze); cage.position.set(.82, 2.32, .1); g.add(cage);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8), cantM.glow); fl.position.set(.82, 2.32, .1); g.add(fl);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(.34, 10, 8), basic(0xffc070, .16, true)); halo.position.copy(fl.position); g.add(halo);
  }
}
// a Cantor of a district falls: the way on opens, and the district is quiet for a while
function guardFall(e) {
  const G = GUARD[spec().d] || GUARD[3], n = 30 + 5 * (spec().d || 1); run.embers += n; save.scrap += 2; save.guards = save.guards || {}; save.guards[e.t] = (save.guards[e.t] || 0) + 1; store();
  queueVision('cantor'); stamp('+2 scrap'); jUnlock(GNAME[e.t]); lore('lo_' + GNAME[e.t]); if (e.shell) { scene.remove(e.shell); e.shell = null; } for (const k of e.turrets || []) if (!k.dying) hurtEnemy(k, 999, 0, 0); if (e.t === 'a') { if (e.hm) { scene.remove(e.hm); e.hm = null; } if (e.sonar) { scene.remove(e.sonar.m); e.sonar = null; } e.a.sink = 0; } if (e.t === 'i') { if (e.rule) for (const s of e.rule.m) if (!s.dying) hurtEnemy(s, 999, 0, 0); ismayEndRule(e); stopDark(); for (const B of e.beams || []) { scene.remove(B.m); scene.remove(B.sm); } e.beams = []; for (const s of e.seats || []) { s.fl.material.color.setHex(0x3a3448); s.halo.material.opacity = 0; } }
  showBanner(G.n.replace('CANTOR ', '') + ' FALLS SILENT', e.t === 'e' ? `+${n} glints. Every bell in the yard stops at once.` : e.t === 'c' ? `+${n} glints. Every kiln in the Glazeworks goes cold at once, and somewhere a lot of people cough.` : e.t === 'a' ? `+${n} glints. Every ear in the Listening Halls cracks down the middle. For the first time in years, nobody is listening.` : e.t === 'i' ? `+${n} glints. Every seat in the council goes dark. All over the city, children wake up in the night and don't know why.` : `+${n} glints. The lanterns go out, and the stones stay dark.`);
  for (const B of (room && room.bossBells) || []) B.amp = .9;
  if (e.shM) { scene.remove(e.shM); e.shM = null; } if (e.mark) { scene.remove(e.mark); e.mark = null; } burrowLampOff(e); e.a.sink = 0; e.a.group.visible = true;
  if (e.t === 'm' && save.guards.m >= 2) lore('lo_she');
}
function makeWarden(e, W) {
  e.warden = W; e.maxhp *= 6.5; e.hp = e.maxhp; e.dmg *= 1.3; e.r *= 1.3; e.spd *= .92; e.wT = 5; e.wR = 4; e.enr = 0;
  e.a.group.scale.setScalar(1.38); if (e.a.fm) e.a.fm.forEach(f => { f.base.multiply(new THREE.Color(1.12, 1.02, 1.3)); f.m.uniforms.uTint.value.copy(f.base); });
  e.halo = flat(ringGeo, basic(0xe6e0c8, .5, true), e.a.x, e.a.z, 1.1);
  boss = e; $('boss').classList.add('one'); $('boss').querySelector('.nm').textContent = W.n; $('boss').querySelector('.tt').textContent = W.tt; $('boss').classList.remove('hidden');
  S.ring(); addShake(.15); rum(300, .5, .3); jUnlock('wardens');
}
// on top of its kind's own fight: everything sooner, a call for help every few seconds, and from half health a ring of hush with a warning
function wardenFrame(e, dt) {
  const a = e.a, W = e.warden; e.cd -= dt * (e.enr ? .9 : .55);
  if (e.halo) { e.halo.position.set(a.x, .03, a.z); e.halo.material.opacity = .35 + .2 * Math.sin(time * 4); }
  e.wT -= dt; if (e.wT <= 0) { e.wT = e.enr ? 6.5 : 8.5; const n = e.enr ? 3 : 2; for (let i = 0; i < n; i++) { const an = Math.random() * 6.283, x = clamp(a.x + Math.sin(an) * 3, -HN + 1.5, HN - 1.5), z = clamp(a.z + Math.cos(an) * 3, -HN + 1.5, HN - 1.5); tele.push({ x, z, t: 1.2, type: W.esc, m: sealMark(scene, x, z, .2, 0xa24cff) }); } }
  if (!e.enr && e.hp < e.maxhp * .5) { e.enr = 1; e.spd *= 1.25; stamp(W.n.replace(/^THE /, '') + ' rages'); addRing(a.x, a.z, .2, 5, 9, e.dmg * .7); S.ring(); addShake(.2); a.echoAmt = 1.4; }
  if (e.enr) { e.wR -= dt; if (e.wR <= 0 && !e.wRing) { e.wRing = .75; S.windup('k', .75); e.tmR = humMark(scene, a.x, a.z, 2.4); }
    if (e.wRing) { e.wRing -= dt; a.seize = Math.max(a.seize, .5); if (e.tmR) { e.tmR.position.set(a.x, .03, a.z); e.tmR.material.opacity = .1 + (1 - e.wRing / .75) * .35; } if (e.wRing <= 0) { e.wRing = 0; e.wR = 4.5; if (e.tmR) { scene.remove(e.tmR); e.tmR = null; } addRing(a.x, a.z, .3, 5.2, 8.5, e.dmg * .8); S.ring(); addShake(.12); } } }
}
// the visions: a short scene after a Warden or a Cantor falls, each seen once
let vis = null, visionQ = null;
const VISION_FOR = { warden: ['lighting', 'watchers', 'cell', 'book', 'map', 'letters'], cantor: ['city', 'ward', 'redhour', 'torches'], gate: ['fall', 'coat', 'field'], death: ['walkback'], win: ['morning'], camp: ['watch', 'radio'], district: ['stair'] };
const CAMP_SCENES = ['walkback', 'morning', 'watch', 'stair', 'radio']; // these belong to their own moments, so a fight never borrows them
let afterRun = null; // 'death' or 'win': what the camp should show Ode on the way back in
function queueVision(kind) { save.visions = save.visions || []; const k = (VISION_FOR[kind] || []).find(x => !save.visions.includes(x)) || VISION_KEYS.find(x => !save.visions.includes(x) && !CAMP_SCENES.includes(x)); if (k) visionQ = { k, t: 4.2 }; } // any new scene finds its way in, even one no fight asks for
// signal bleed: a moment of one of the scenes cutting through the fight, torn and scrambled. Never with flashes turned down, never twice close together
let bleedCD = 14;
function bleed(chance, dur = .8, key) {
  if (O.flash || !run || state !== 'play' || talk || paused || !pa || (!key && (bleedCD > 0 || Math.random() > chance)) || (vis && (vis.on || vis.flashing)) || visionQ) return false;
  if (!vis) vis = createVisions(renderer, () => ({ built: pa.built, weapon: pa.weapon, other: BUILT.static, calder: BUILT.calder, cast: [BUILT.static, BUILT.calder, BUILT.sable].filter(Boolean) }));
  const k = key || VISION_KEYS[Math.floor(Math.random() * VISION_KEYS.length)]; if (!vis.flash(k, dur)) return false;
  bleedCD = 24 + Math.random() * 26; S.tape(); abT = Math.max(abT, .03); return true;
}
const sp0boss = () => { const q = spec(); return !!(q && q.boss); };
function startVision(k, after) { if (!vis) vis = createVisions(renderer, () => ({ built: pa.built, weapon: pa.weapon, other: BUILT.static, calder: BUILT.calder, cast: [BUILT.static, BUILT.calder, BUILT.sable].filter(Boolean) })); save.visions = save.visions || []; if (!save.visions.includes(k)) save.visions.push(k); store();
  og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, ov.width, ov.height); wipeT = 0; // the room wipe would stay frozen over the scene
  document.body.classList.add('cine'); vis.start(k, () => { document.body.classList.remove('cine'); last = performance.now(); after && after(); }); }
function wardenFall(e) {
  if (e.halo) { scene.remove(e.halo); e.halo = null; } if (e.tmR) { scene.remove(e.tmR); e.tmR = null; }
  ents.forEach(o => { if (o !== e && !o.dying) { o.dying = 1.3; if (o.a.play) o.a.play('die', { snap: true }); } }); tele.forEach(t => scene.remove(t.m)); tele = [];
  $('boss').classList.add('hidden'); boss = null; const n = Math.round((20 + 4 * (spec().d || 1)) * (save.proj.tower ? 1.5 : 1)); run.embers += n; save.wardens = (save.wardens || 0) + 1; store();
  queueVision('warden'); showBanner(e.warden.n + ' FALLS', `+${n} glints, and a gift for the door.`); S.bossFall(); hitstop = .15; addShake(.25); rum(500, .8, .6); dropOrbs(e.a.x, e.a.z, 10);
}
function mkEnemy(t, x, z) {
  const d = ED[t], s = 1 + (run.room - 1) * .16, cant = CANT.includes(t);
  const hm = (rule('soft') && !cant ? 1.25 : 1) * (rule('bow') && cant ? 1.33 : 1), dm = rule('grey') ? 1.2 : 1, sm = rule('eyes') ? 1.12 : 1;
  const a = t === 'v' ? new Moth() : t === 'w' ? new Kite() : t === 'x' ? new Anchor() : spawnActor(t === 'o' ? 'ode' : t === 'f' || t === 'g' || t === 'r' || t === 'n' || t === 'y' ? 'stilled' : t === 'b' ? 'warden' : t === 'h' ? 'hollis' : t === 'e' ? 'vell' : t === 'm' ? 'mereth' : t === 'c' ? 'corra' : t === 'i' ? 'ismay' : t === 'a' ? 'aurel' : 'orsolo');
  if (t === 'n' && a.fm) a.fm.forEach(f => { f.base.multiply(new THREE.Color(.42, .4, .5)); f.m.uniforms.uTint.value.copy(f.base); });
  if (t === 'n') { if (!snufM) snufM = [surfMat(envU(), [.2, .18, .16]), surfMat(envU(), [.75, .58, .24])]; const st = new THREE.Group(); st.position.set(.42, 0, .12); a.group.add(st); const pole = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.025, .03, 2.5, 6), 10), snufM[0]); pole.position.y = 1.25; st.add(pole); const cup = new THREE.Mesh(attrs(new THREE.ConeGeometry(.11, .16, 10, 1, true), 5), snufM[1]); cup.position.y = 2.5; cup.rotation.x = Math.PI; st.add(cup); }
  if ((t === 'g' || t === 'r') && a.fm) a.fm.forEach(f => { f.base.multiply(t === 'g' ? new THREE.Color(.75, .7, 1.15) : new THREE.Color(.5, .46, .47)); f.m.uniforms.uTint.value.copy(f.base); });
  if (t === 'g' && a.rig) { // a Glazer: glaze gathered in both hands, lit violet, and a thin ring of it standing behind the head
    for (const hb of ['handL', 'handR']) { const o = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), basic(0xb48cff, .85, true)); o.position.set(0, -.1, 0); a.rig.by[hb].add(o); const h2 = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), basic(0x8a5cff, .16, true)); h2.position.copy(o.position); a.rig.by[hb].add(h2); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.2, .012, 5, 20), basic(0xd8c8ff, .7, true)); ring.position.set(0, .12, -.1); a.rig.by.head.add(ring); }
  if (t === 'r' && a.rig) { // a Penitent: an iron collar, and a small bell on a cord that it was told to carry
    const col = new THREE.Mesh(new THREE.TorusGeometry(.085, .016, 5, 14), basic(0x1c1c20, 1)); col.rotation.x = Math.PI / 2; col.position.set(0, .03, 0); a.rig.by.neck.add(col);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .2, 4), basic(0x2a241c, 1)); cord.position.set(0, -.08, .11); a.rig.by.neck.add(cord);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(.04, .07, 8), basic(0xc08a30, 1)); bell.position.set(0, -.2, .11); a.rig.by.neck.add(bell); const bg = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 5), basic(0xffb060, .22, true)); bg.position.copy(bell.position); a.rig.by.neck.add(bg); }
  if (t === 'y') binderDress(a);
  if (t === 'o') { try { a.setWeapon(weapon()); } catch (err) { } if (a.fm) a.fm.forEach(f => { f.base.lerp(new THREE.Color(1.25, 1.24, 1.3), .62); f.m.uniforms.uTint.value.copy(f.base); }); } // your coat, your torch, and white hands
  if ((t === 'e' || t === 'm') && a.name === 'Orsolo') propCantor(a, t); // only if their own bodies have not finished building
  { const kitOf = { f: 'stilled', g: 'glazer', r: 'penitent', n: 'snuffer', b: 'warden' }[t]; if (kitOf && a.rig) try { regalia(a, kitOf); } catch (err) { console.warn('kit', t, err); } } // what each of them still carries
  a.x = x; a.z = z; a.yaw = Math.atan2(pa.x - x, pa.z - z);
  if (t === 'v') hint('moth'); else if (t === 'w') hint('kite'); else if (t === 'b') hint('warden'); else if (cant && t !== 'h') hint('boss'); else if (t === 'g') hint('glazer'); else if (t === 'n') hint('snuffer'); else if (t === 'r') hint('penitent'); else if (t === 'y') hint('binder'); else if (t !== 'o') jUnlock('stilled');
  return { t, cant, a, r: d.r, hp: d.hp * s * hm, maxhp: d.hp * s * hm, spd: d.spd * sm * rnd(.9, 1.1), dmg: d.dmg * s * dm, st: 'chase', stT: 0, cd: .7 + Math.random(), stun: 0, kx: 0, kz: 0, strafe: Math.random() < .5 ? 1 : -1, pat: 0, summ: 0, struck: 0, dying: 0, sc: t === 'g' ? 1.06 : t === 'r' ? .86 : 1 };
}
// two cards arriving together (a trouble and a happening, say) would wipe each other out: the second waits its turn,
// and the first is cut short to a readable two seconds so the wait is brief
let bannerQ = [];
function showBanner(a, b) {
  if (!atCamp() && banner && state === 'play' && (banner.a || a)) { const age = banner.T - banner.t; if (age < 2.2) { bannerQ.push([a, b]); if (bannerQ.length > 2) bannerQ.shift(); banner.t = Math.min(banner.t, 2.2 - age); return; } }
  setBanner(a, b); }
function setBanner(a, b) { const T = atCamp() ? clamp(2.4 + ((a || '').length + (b || '').length) / 26, 3.5, 9) : clamp(2.6 + ((b || '').length - 60) / 28, 2.6, 7.5); banner = { a, b, t: T, T }; } // in a room, long lines stay up long enough to read
// move names that used to stamp across the screen. The effect itself shows what happened, so they say nothing now
const QUIET = /^(Blaze|Flicker|Short circuit|Two Echoes|Salt Skin|Turned back|Torn free|Vesper|.* rages)/;
function stamp(txt) { if (QUIET.test(txt) && txt !== 'Vesper is listening') return; const el = $('stamp'); el.textContent = txt; el.classList.remove('hidden', 'go'); void el.offsetWidth; el.classList.add('go'); }
function chain(n) { comboN += n; comboT = 2.2; run.best = Math.max(run.best, comboN); const c = $('combo'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }

/* ---------- input: keyboard and mouse first, an Xbox controller just as fully, touch as a fallback ---------- */
const keys = {}; let jx = 0, jy = 0, joy = null, inputMode = touch ? 'touch' : 'kb';
const mouse = { x: 0, y: 0, down: false };
const s2w = (vx, vy) => [(vx + vy) * .7071, (vy - vx) * .7071]; // a screen direction to the world, for the iso camera
function setMode(m) { if (m === inputMode) return; inputMode = m; document.body.classList.toggle('pad', m === 'pad'); glyphs(); }
// button glyphs follow whatever you last touched, and whatever you bound
const PB = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', '⧉', '≡', 'LS', 'RS', '↑', '↓', '←', '→'];
const PCLS = i => i <= 3 ? 'g' + PB[i] : i === 8 || i === 9 ? 'gV' : i === 10 || i === 11 ? 'gS' : 'gT';
const padG = i => i == null ? '<kbd>–</kbd>' : `<b class="g ${PCLS(i)}">${PB[i]}</b>`;
const keyName = k => k == null ? '–' : k === ' ' ? 'Space' : k.length === 1 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1).replace('arrow', '');
const keyG = k => `<kbd>${keyName(k)}</kbd>`;
const KB = { strike: '<kbd>LMB</kbd>', noise: '<kbd>RMB</kbd>', move: '<kbd>WASD</kbd>', pause: '<kbd>Esc</kbd>', back: '<kbd>Esc</kbd>', aim: '<kbd>Mouse</kbd>', skip: '<kbd>Esc</kbd>', sel: '<kbd>Enter</kbd>', tabL: '<kbd>1</kbd>', tabR: '<kbd>3</kbd>' };
const PD = { move: '<b class="g gS">L</b>', pause: '<b class="g gV">≡</b>', back: '<b class="g gB">B</b>', aim: '<b class="g gS">R</b>', skip: '<b class="g gY">Y</b>', sel: '<b class="g gA">A</b>', next: '<b class="g gA">A</b>', tabL: '<b class="g gT">LB</b>', tabR: '<b class="g gT">RB</b>' };
const TC = { strike: '<kbd>STRIKE</kbd>', dash: '<kbd>DASH</kbd>', noise: '<kbd>FLARE</kbd>', spark: '<kbd>SPARK</kbd>', call: '<kbd>VESPER</kbd>', layer: '<kbd>ECHO</kbd>', map: '<kbd>MAP</kbd>', move: '<kbd>DRAG</kbd>', use: '<kbd>TAP</kbd>', next: '<kbd>TAP</kbd>', skip: '', sel: '<kbd>TAP</kbd>' };
const BIND = ['strike', 'dash', 'noise', 'spark', 'layer', 'call', 'use', 'map'];
function gl(a) {
  if (inputMode === 'touch') return TC[a] || '';
  if (inputMode === 'pad') return PD[a] || (BIND.includes(a) ? padG(O.binds.pad[a][0]) : '');
  if (a === 'next') a = 'use'; if (a === 'tabL') return keyG(O.binds.kb.map.includes('q') ? '1' : 'q'); if (a === 'tabR') return keyG(O.binds.kb.map.includes('e') ? '3' : 'e');
  return KB[a] || (BIND.includes(a) ? keyG(O.binds.kb[a][0]) : '');
}
const isK = (a, k) => O.binds.kb[a].includes(k);
let hintCur = null;
function glyphs() {
  if (hintCur) $('hintP').innerHTML = HINTS[hintCur][1]();
  $('kDash').innerHTML = 'DASH ' + gl('dash'); $('kNoise').innerHTML = 'FLARE ' + gl('noise'); $('kSpark').innerHTML = 'SPARK ' + gl('spark'); $('kCall').innerHTML = 'VESPER ' + gl('call'); $('kLayer').innerHTML = (LAYERS[curLayer()] || LAYERS.encore).n.toUpperCase() + ' ' + gl('layer');
  $('hubHelp').innerHTML = inputMode === 'touch' ? (O.left ? 'Drag on the right to walk.' : 'Drag on the left to walk.') + ' Tap a prompt to use it. The salt arch to the north leads into Halcyon.' : `${gl('move')} walk &nbsp; ${gl('use')} talk / use &nbsp; ${gl('map')} ledger &nbsp; ${gl('pause')} settings`;
  $('dlgNx').innerHTML = inputMode === 'touch' ? gl('next') : `${gl('next')} next<span class="sk">${gl('skip')} skip</span>`; $('tut').dataset.s = ''; $('legend').dataset.k = '';
  document.querySelectorAll('[data-gl]').forEach(e => e.innerHTML = gl(e.dataset.gl));
}
glyphs();
const USE = ['f', 'enter'];
const RESERVED = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'escape', 'enter', 'p', 'meta', 'control', 'alt', 'capslock'];
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(), was = keys[k]; keys[k] = 1; setMode('kb');
  if (cap) { e.preventDefault(); if (cap.dev === 'kb' && !was) capKey(k); return; }
  const scr = curScreen(), menu = !!scr && scr !== 'hub', ae = document.activeElement;
  if (k === 'tab' || (!menu && (k.startsWith('arrow') || k === ' '))) e.preventDefault();
  if (was) return;
  if (arrive && state === 'play' && !paused && (k === 'escape' || k === ' ' || isK('use', k) || USE.includes(k))) { skipArrive(); return; }
  if (k === 'escape') {
    if (talk) { skipTalk(); return; }
    if (menu) { if (BACKS[scr]) $(BACKS[scr]).click(); return; }
    if (state === 'play') setPause(true); else if (state === 'hub') openSettings('hub'); return;
  }
  if (menu) {
    if (scr === 'map') { if (isK('map', k) || k === 'm') { closeMap(); return; } if (k === 'q' || k === '1') { cycleTab(-1); return; } if (k === 'e' || k === '3') { cycleTab(1); return; } }
    if (scr === 'howto') { if (k === 'q' || k === 'pageup') { guideFlip(-1); return; } if (k === 'e' || k === 'pagedown') { guideFlip(1); return; } }
    if (scr === 'boon' && k >= '1' && k <= '3') { const c = $('cards').children[+k - 1]; if (c) c.click(); return; }
    if (k.startsWith('arrow')) { if (ae && ae.type === 'range' && (k === 'arrowleft' || k === 'arrowright')) return; e.preventDefault(); if (moveFocus($(scr), k.slice(5))) S.ui('move'); }
    return;
  }
  if (state === 'hub') { const use = isK('use', k) || USE.includes(k); if (talk) { if (use || k === ' ') nextLine(); return; } if (use) interact(); else if (isK('map', k) || k === 'm') openMap('hub'); else if (isK('strike', k)) campStrike(); return; }
  if (state === 'play' && talk) { if (isK('use', k) || USE.includes(k) || k === ' ') nextLine(); return; }
  if (state !== 'play' || paused) return;
  if (k === 'p') { setPause(true); return; }
  if (isK('map', k) || k === 'm') { openMap('play'); return; }
  if (isK('strike', k)) attack(); if (isK('dash', k)) dash(); if (isK('noise', k)) noiseDown('kb'); if (isK('spark', k)) { if (inputMode === 'kb') mouseAim(); spark(true); } if (isK('layer', k)) layerAct(); if (isK('call', k)) callVesper();
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys[k] = 0; if (isK('noise', k) && pl && pl.nchSrc === 'kb') noiseUp(); });
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
function mouseAim() { ray.setFromCamera(new THREE.Vector2(mouse.x / W * 2 - 1, -mouse.y / H * 2 + 1), cam); if (ray.ray.intersectPlane(plane, hitP)) pl.face = Math.atan2(hitP.x - pa.x, hitP.z - pa.z); }
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); }); // no autoscroll on a middle click
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') {
    setMode('touch'); if (talk) { nextLine(); return; } if (arrive && state === 'play' && !paused) skipArrive();
    if (((state === 'play' && !paused) || (state === 'hub' && curScreen() === 'hub')) && (O.left ? e.clientX > W * .4 : e.clientX < W * .6) && !joy) joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY };
    return;
  }
  setMode('kb'); mouse.x = e.clientX; mouse.y = e.clientY;
  if (state === 'hub') { if (talk) nextLine(); else if (e.button === 0) campStrike(); return; }
  if (state === 'play' && talk) { nextLine(); return; }
  if (state !== 'play' || paused) return;
  if (e.button === 2) { noiseDown('mouse'); return; }
  if (e.button === 1) { e.preventDefault(); mouseAim(); spark(true); return; }
  if (e.button === 0) { mouse.down = true; mouseAim(); attack(true); }
});
addEventListener('pointerup', e => { if (e.button === 0) mouse.down = false; if (e.button === 2 && pl && pl.nchSrc === 'mouse') noiseUp(); });
cv.addEventListener('pointermove', e => {
  if (e.pointerType !== 'touch') { if (inputMode === 'pad' && Math.abs(e.clientX - mouse.x) + Math.abs(e.clientY - mouse.y) > 8) setMode('kb'); mouse.x = e.clientX; mouse.y = e.clientY; return; }
  if (!joy || e.pointerId !== joy.id) return; const dx = e.clientX - joy.ox, dy = e.clientY - joy.oy, m = Math.hypot(dx, dy), R = 55;
  if (m > R) { joy.ox = e.clientX - dx / m * R; joy.oy = e.clientY - dy / m * R; } jx = (e.clientX - joy.ox) / R; jy = (e.clientY - joy.oy) / R;
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (joy && e.pointerId === joy.id) { joy = null; jx = jy = 0; } });
for (const [id, fn] of [['bA', () => attack()], ['bD', () => dash()], ['bF', () => noiseDown('touch')], ['bS', () => spark()], ['bL', () => layerAct()], ['bV', () => callVesper()]]) { const el = $(id); el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('press'); if (state === 'play' && !paused) fn(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, () => el.classList.remove('press')); }
$('bA').addEventListener('pointerdown', () => { bAheld = true; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('bA').addEventListener(n, () => { bAheld = false; });
for (const n of ['pointerup', 'pointercancel']) $('bF').addEventListener(n, () => { if (pl && pl.nchSrc === 'touch') noiseUp(); });
document.addEventListener('gesturestart', e => e.preventDefault());
function moveInput() {
  let vx = jx + pad.lx, vy = jy + pad.ly;
  if (keys.a || keys.arrowleft) vx -= 1; if (keys.d || keys.arrowright) vx += 1; if (keys.w || keys.arrowup) vy -= 1; if (keys.s || keys.arrowdown) vy += 1;
  const m = Math.hypot(vx, vy); if (m < .18) return [0, 0, 0];
  const [wx, wz] = s2w(vx / m, vy / m); return [wx, wz, Math.min(1, m)];
}
// the controller: polled every frame. Menus are driven with the d-pad or stick, A and B.
let padWas = false;
function padFrame(dt) {
  pad.poll();
  if (pad.on !== padWas) {
    padWas = pad.on; if (pad.on) setMode('pad');
    const t = $('padT'), P = a => padG(O.binds.pad[a][0]);
    t.innerHTML = pad.on ? `<b>Controller connected</b><span>${P('strike')} strike ${P('dash')} dash ${P('noise')} flare ${P('spark')} spark <b class="g gS">R</b> aim ${P('map')} ledger</span>` : '<b>Controller disconnected</b>';
    t.classList.remove('go'); void t.offsetWidth; t.classList.add('go');
    if (!pad.on) { if (inputMode === 'pad') setMode(touch ? 'touch' : 'kb'); if (state === 'play' && !paused && !curScreen()) setPause(true); }
  }
  if (!pad.on) return;
  const H = b => pad.hit(b), HB = a => O.binds.pad[a].some(H);
  if (pad.cur.some((v, i) => v && !pad.prev[i]) || pad.lm > .3 || pad.rm > .3) { setMode('pad'); unlock(); }
  if (cap) { if (cap.dev === 'pad') capPad(); return; }
  const scr = curScreen();
  if (scr && scr !== 'hub') { // menus
    const el = $(scr), d = pad.navDir(dt), ae = document.activeElement;
    if (d) {
      if (ae && ae.type === 'range' && el.contains(ae) && (d === 'left' || d === 'right')) { d === 'left' ? ae.stepDown() : ae.stepUp(); ae.dispatchEvent(new Event('input')); ae.dispatchEvent(new Event('change')); S.ui('move'); }
      else if (moveFocus(el, d)) S.ui('move');
    }
    if (H(BTN.A)) { if (ae && el.contains(ae) && ae.tagName !== 'TEXTAREA' && ae.type !== 'range') ae.click(); else if (!el.contains(ae)) { const f = focusables(el)[0]; if (f) f.focus(); } }
    if (H(BTN.B) && BACKS[scr]) $(BACKS[scr]).click();
    if (scr === 'howto') { if (H(BTN.LB) || H(BTN.LT)) guideFlip(-1); if (H(BTN.RB) || H(BTN.RT)) guideFlip(1); }
    if (scr === 'map') { if (H(BTN.LB) || H(BTN.LT)) cycleTab(-1); if (H(BTN.RB) || H(BTN.RT)) cycleTab(1); if (HB('map') && !H(BTN.A) && !H(BTN.B)) closeMap(); }
    if (H(BTN.MENU) && (scr === 'pause' || scr === 'settings' && back === 'hub')) $(BACKS[scr]).click();
    return;
  }
  if (state === 'hub') {
    if (talk) { if (H(BTN.Y)) skipTalk(); else if (H(BTN.A) || H(BTN.B) || H(BTN.X) || HB('use')) nextLine(); return; }
    if (HB('use')) interact(); else if (HB('map')) openMap('hub'); else if (H(BTN.MENU)) openSettings('hub'); else if (HB('strike')) campStrike();
    return;
  }
  if (state !== 'play' || paused) return;
  if (arrive) { if (H(BTN.A) || H(BTN.B) || H(BTN.X) || H(BTN.Y)) skipArrive(); return; }
  if (talk) { if (H(BTN.Y) || H(BTN.B)) skipTalk(); else if (H(BTN.A) || H(BTN.X)) nextLine(); return; }
  if (H(BTN.MENU)) { setPause(true); return; }
  if (HB('map')) { openMap('play'); return; }
  if (pad.rm > .35) { const [wx, wz] = s2w(pad.rx, pad.ry); pl.aimPad = Math.atan2(wx, wz); } else pl.aimPad = null;
  const aim = () => { if (pl.aimPad != null) pl.face = pl.aimPad; return pl.aimPad != null; };
  if (HB('strike')) attack(aim());
  else if (rank() < 4 && O.binds.pad.strike.some(b => pad.down(b)) && pl.atkCd <= 0 && pa.dashT <= 0 && pl.buf <= 0) attack(aim()); // hold to keep swinging
  if (HB('dash')) dash();
  if (HB('noise')) noiseDown('pad'); if (HB('call')) callVesper();
  if (pl.nch != null && pl.nchSrc === 'pad' && !O.binds.pad.noise.some(b => pad.down(b))) noiseUp();
  if (HB('spark')) spark(aim());
  if (HB('layer')) layerAct();
}

/* ---------- the Controls screen: a diagram of the pad, and rebinding ---------- */
let cap = null, ctlFrom = 'title';
const ACTS = [['strike', 'Strike'], ['dash', 'Dash'], ['noise', 'Flare'], ['spark', 'Sparkwire'], ['layer', 'Layer'], ['call', 'Call Vesper'], ['use', 'Talk / use'], ['map', 'Ledger']];
function openControls(from) { ctlFrom = from; cap = null; show('controls'); renderControls(); S.ui('ok'); }
$('ctBack').onclick = () => { if (cap) { endCap(); return; } S.ui('back'); show(ctlFrom); if (ctlFrom === 'settings') renderSettings(); };
$('ctReset').onclick = () => { O.binds = DEF_BINDS(); store(); S.ui('ok'); renderControls(); glyphs(); };
function renderControls() {
  const foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.id : null, B = O.binds;
  const cell = (dev, a, i) => { const v = B[dev][a][i], id = `${dev}-${a}-${i}`, w = cap && cap.id === id;
    return `<td><button data-id="${id}" data-dev="${dev}" data-a="${a}" data-i="${i}" class="${w ? 'wait' : ''}">${w ? (dev === 'kb' ? 'Press a key' : 'Press a button') : dev === 'kb' ? keyName(v) : v == null ? '–' : padG(v)}</button></td>`; };
  $('bindList').innerHTML = `<thead><tr><th></th><th colspan="2">Keyboard</th><th colspan="2">Controller</th></tr></thead><tbody>`
    + `<tr><td>Move</td><td colspan="2"><kbd>WASD</kbd> <kbd>Arrows</kbd></td><td colspan="2">${padG(10)} left stick</td></tr>`
    + `<tr><td>Aim</td><td colspan="2"><kbd>Mouse</kbd></td><td colspan="2">${padG(11)} right stick</td></tr>`
    + ACTS.map(([a, n]) => `<tr><td>${n}</td>${cell('kb', a, 0)}${cell('kb', a, 1)}${cell('pad', a, 0)}${cell('pad', a, 1)}</tr>`).join('')
    + `<tr><td>Pause</td><td colspan="2"><kbd>Esc</kbd> <kbd>P</kbd></td><td colspan="2">${padG(9)} Menu</td></tr></tbody>`;
  $('bindList').querySelectorAll('button').forEach(b => { b.onclick = () => startCap(b.dataset.dev, b.dataset.a, +b.dataset.i); if (b.dataset.id === foc) b.focus(); });
  $('ctNote').innerHTML = cap ? (cap.dev === 'kb' ? `Press the key for <b>${ACTS.find(x => x[0] === cap.a)[1]}</b>. <kbd>Esc</kbd> cancels${cap.i ? ', <kbd>Backspace</kbd> clears it' : ''}.` : `Press the button for <b>${ACTS.find(x => x[0] === cap.a)[1]}</b>. ${padG(9)} cancels${cap.i ? `, ${padG(8)} clears it` : ''}.`) + (cap.msg ? ` <span style="color:#ff9a7a">${cap.msg}</span>` : '')
    : 'Select a binding, then press the key or button you want. Strike also sits on the left mouse button and Flare on the right. Movement, Esc and Enter, and A and B in menus never move.';
  $('padDiagram').innerHTML = padSVG();
}
function startCap(dev, a, i) { cap = { dev, a, i, id: `${dev}-${a}-${i}`, armed: false }; S.ui('ok'); renderControls(); }
function endCap(msg) { const id = cap && cap.id; cap = null; renderControls(); glyphs(); const b = $('bindList').querySelector(`[data-id="${id}"]`); if (b) b.focus(); if (msg) S.ui(msg); }
function assign(val) {
  const B = O.binds[cap.dev], arr = B[cap.a], old = arr[cap.i];
  if (val == null) { if (cap.i > 0) arr.splice(cap.i, 1); store(); endCap('back'); return; }
  for (const a in B) { const j = B[a].indexOf(val); if (j < 0 || (a === cap.a && j === cap.i)) continue; if (old != null && !(a === cap.a)) B[a][j] = old; else B[a].splice(j, 1); if (!B[a].length) B[a].push(old != null ? old : DEF_BINDS()[cap.dev][a][0]); }
  if (cap.i >= arr.length) arr.push(val); else arr[cap.i] = val; store(); endCap('ok');
}
function capKey(k) {
  if (k === 'escape') { endCap('back'); return; }
  if (k === 'backspace' || k === 'delete') { assign(null); return; }
  if (RESERVED.includes(k)) { cap.msg = 'That key is kept for moving and menus.'; S.ui('no'); renderControls(); return; }
  assign(k);
}
function capPad() {
  if (!cap.armed) { if (!pad.cur.some(v => v)) cap.armed = true; return; }
  const i = pad.cur.findIndex((v, j) => v && !pad.prev[j]); if (i < 0) return;
  if (i === BTN.MENU) { endCap('back'); return; }
  if (i === BTN.VIEW && cap.i > 0) { assign(null); return; }
  if (i >= 12) { cap.msg = 'The d-pad is kept for menus.'; S.ui('no'); renderControls(); return; }
  assign(i);
}
// a plain controller outline with leader lines to what each button does, built from the bindings
function padSVG() {
  const P = O.binds.pad, does = i => { const l = ACTS.filter(([a]) => P[a].includes(i)).map(x => x[1]); return l; };
  const extra = { 9: ['Pause'], 10: ['Move'], 11: ['Aim'], 12: ['Menus'] };
  const pos = { 6: [150, 66], 4: [150, 88], 8: [232, 138], 10: [178, 150], 12: [212, 196], 7: [370, 66], 5: [370, 88], 9: [288, 138], 3: [372, 126], 1: [394, 148], 2: [350, 148], 0: [372, 170], 11: [308, 196] };
  const L = [[6, 40], [4, 72], [8, 104], [10, 150], [12, 214]], Rt = [[7, 30], [5, 56], [9, 82], [3, 108], [1, 134], [2, 160], [0, 186], [11, 236]];
  let s = `<svg viewBox="0 0 520 280"><path class="bd" d="M150 98 Q260 80 370 98 Q424 110 442 190 Q458 258 410 262 Q378 266 348 222 L172 222 Q142 266 110 262 Q62 258 78 190 Q96 110 150 98Z"/>`;
  s += `<rect class="bt" x="124" y="58" width="52" height="16" rx="6"/><rect class="bt" x="124" y="80" width="52" height="14" rx="6"/><rect class="bt" x="344" y="58" width="52" height="16" rx="6"/><rect class="bt" x="344" y="80" width="52" height="14" rx="6"/>`;
  s += `<circle class="bt" cx="178" cy="150" r="17"/><circle class="bt" cx="308" cy="196" r="17"/><path class="bt" d="M204 180h16v8h8v16h-8v8h-16v-8h-8v-16h8z"/><circle class="bt" cx="232" cy="138" r="7"/><circle class="bt" cx="288" cy="138" r="7"/>`;
  for (const [i, c] of [[3, '#e8c432'], [1, '#e0473c'], [2, '#3b8ee0'], [0, '#5ec04a']]) s += `<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="10" fill="${c}"/><text x="${pos[i][0]}" y="${pos[i][1] + 4}" text-anchor="middle" style="fill:#06110f;font-weight:900">${PB[i]}</text>`;
  const lab = (i, y, right) => { const t = [...(extra[i] || []), ...does(i)], [bx, by] = pos[i], n = i === 12 ? 'D-pad' : PB[i];
    const x = right ? 512 : 8, lx = right ? 452 : 68;
    s += `<path class="ln" d="M${right ? lx : lx} ${y - 4} L${bx} ${by}"/><text x="${x}" y="${y}" text-anchor="${right ? 'end' : 'start'}"><tspan style="fill:var(--teal)">${n}</tspan> ${t.join(', ') || '–'}</text>`; };
  for (const [i, y] of L) lab(i, y, false); for (const [i, y] of Rt) lab(i, y, true);
  return s + '</svg>';
}
// how to play: the same table, always matching the bindings
function renderHowto() { }

// ---- the playtest guide: what this is, how a run goes, how to fight, the controls, the camp, and what we already know is broken ----
// KNOWN: keep this list honest. It is shown to every playtester.
const KNOWN = [
  'Balance is a first pass, the newest Cantors (Aurel, Corra and Ismay) most of all. If a fight feels unfair or too easy, tell us where.',
  'Big fights and heavy effects can drop the frame rate on slower machines and phones. Settings → Detail (Low) and Combat effects lower the cost.',
  'Music only starts after your first click or key press. Browsers require that.',
  'Notes and lore cards sometimes pop up while you are busy. Everything they say is kept in the ledger\'s journal.',
  'The camp\'s newer areas (the tents, the tally wall, the lookout) are early art and will be detailed further.',
  'Touch controls are newer than keyboard and controller. Settings → Accessibility can make the buttons larger or move them to the left.',
  'Short scenes sometimes cut into a fight for under a second, torn and flickering. Settings → Flashes (Reduced) turns that off, along with the rings and shafts of light on hits.',
  'The scenes are new. If one plays at a bad moment, looks wrong, or repeats, tell us which.',
  'Progress is saved in this browser only. Clearing site data, or a private window, starts you over.',
  'For a few seconds after loading, the camp can stutter while the last characters (the Cantors) are built in the background.'
];
const GUIDE = [
  ['Welcome', 'Thank you for playing', () => `<p class="lead">Unquiet is an isometric action roguelite. You are <b>Ode</b>, a lampbearer, fighting up through <b>Halcyon</b>, a city the seven Cantors hold still with a hum. You will fall. You wake at camp, a little stronger, and go again.</p>
    <h5>In this build (${VERSION})</h5><ul><li><b>New:</b> eighteen short <b>scenes</b> that play after Wardens, Cantors, the gate, a new district, a fall or a win, and can be watched again at the camp's tape deck (the reel). Now and then one of them cuts into a fight for a moment, torn and scrambled.</li><li><b>New:</b> more things that only happen some runs: moths at the lamp, the Spire's count, glaze rain, salt flowers, a road of lamps, the tower's beam.</li><li><b>New:</b> a tailored coat and a new face for Ode, new idle habits, a lantern for Calder, a busier camp at dusk, trim and marks on every robe, and brighter hits.</li><li>The whole road, from the Quiet Market to the Spire: eight districts and the gate between them.</li><li><b>All seven Cantors</b>, each with a fight of their own: Aurel who hunts by sound, Vell and his bells, Corra and her glaze, Mereth in the garden, Ismay and her Seven Rules, Orsolo at the gate and Hollis at the top.</li><li>Seven Wardens behind skull doors, street layouts that change every run, and <b>troubles</b> and <b>happenings</b>: rooms that go wrong, and moments that come from what you did on earlier runs.</li><li><b>New moments</b>: Sable's wagers by a candle, chalk arrows left by a child who is still awake, a mirror that keeps count of your runs, and a dragon that sometimes comes when nobody called it.</li><li><b>Halcyon changes as you do</b>: silence a Cantor and their people start turning up to help. Vell's apprentices ring his bells wrong from the roofs, Mereth's garden grows back where the hushed fall, Aurel's Halls fall asleep without him, and after Hollis the ones you woke come back to hum.</li><li><b>Fights that read</b>: the hushed take turns instead of all swinging at once, ranged foes mark their aim on the floor, and the end screen shows what each run earned you.</li><li><b>Verses</b>: every line of the two lamp songs is something Ode can live in Halcyon. The journal's Songs page shows which.</li><li>A camp that grows as you go: people walk out of Halcyon when a Cantor falls, and each Cantor you silence leaves a burn on Ode's coat and a charm to wear.</li><li><b>Accessibility</b> in Settings: text size, game speed, fewer flashes, high contrast, hold to keep striking, instant dialogue, and touch button size and side.</li></ul>
    <h5>What helps us most</h5><ul><li>Play at least <b>three runs</b>. Most first runs end in the first districts. That is expected.</li><li>Play the way you normally would. Do not read ahead unless you want to.</li><li>Tell us where you were <b>confused, stuck, bored, or delighted</b>. Exact moments help most.</li><li>After a run, the end screen asks how it felt. Pick a number, add a note, press <b>Copy playtest report</b> and send us what it copies. It holds run stats and your note, nothing personal.</li></ul>
    <p class="note">You can open this guide again from the title screen or the pause menu.</p>`],
  ['How a run works', 'The road up', () => `<p>Leave camp through the arch and you are in Halcyon. Each <b>district</b> is a short region: a <b>street</b> (its layout is new every run), then the district's <b>hall</b>. Clear every wave and two doors open. The sign over each door says what waits behind it:</p>
    <ul><li><span class="ico" style="color:#3fd6c8">GIFT</span>a power from one of the Static's friends. Gifts last until the run ends.</li><li><span class="ico" style="color:#e6e0c8">GLINTS</span>light from the Stilled. It comes home with you, win or lose.</li><li><span class="ico" style="color:#ff9a7a">MEND</span>heals you.</li><li><span class="ico" style="color:#ffb347">SCRAP</span>for building at camp.</li><li><span class="ico" style="color:#c9a8ff">A FRIEND</span>someone to meet, with a gift and a story.</li><li><span class="ico" style="color:#e6e0c8">A WARDEN</span>the skull door: a huge foe and a big payout. Optional.</li></ul>
    <h5>The Cantors</h5><p>Some districts end in a Cantor: <b>Vell</b> in the Bellyard, <b>Aurel</b> in the Listening Halls, <b>Orsolo</b> at the north gate, <b>Corra</b> in the Glazeworks, <b>Mereth</b> in the Honoured Garden, <b>Ismay</b> in the Seven Seats, and <b>Hollis</b> at the top of the Spire. A Cantor's health bar has notches: each notch starts a new phase, and they can't be hurt while the fight changes. Every fight has its own trick; the journal fills in after you meet them.</p>
    <h5>When you fall</h5><p>The Static carry you home. <b>Glints and scrap stay</b>; gifts are gone. Spend what you brought back, then go again.</p>`],
  ['Fighting', 'Keep it lit', () => `<ul><li><b>Strike</b> (${gk('strike')}): chains into a combo. Hold it to Gather a heavier blow (or, with Settings → Hold to keep striking, to keep swinging).</li><li><b>Dash</b> (${gk('dash')}): nothing touches you mid-dash. Two charges.</li><li><b>Flare</b> (${gk('noise')}): a burst of light that stuns everything near you and burns shots out of the air. Hold and release for a bigger Blaze.</li>
      <li><b>Sparkwire</b> (${gk('spark')}): throw a crackling coil. <b>Layer</b> (${gk('layer')}): your gear case power. <b>Vesper</b> (${gk('call')}): the dragon wakes as you deal damage; call it when the ring is full.</li></ul>
    <h5>Read the floor</h5><ul><li><b>Violet</b> on the ground is something about to land. Get out before the count ends.</li><li>A ring of hush with a <b style="color:#3fd6c8">teal gap</b>: stand in the gap.</li><li>Every big attack has a sound that rises to the moment it lands. Dash on the peak.</li></ul>
    <h5>Wake them, don't break them</h5><p>The Stilled are people under glaze. When one is nearly broken and stunned, a <b>warm ring</b> shows. Strike next to it and Ode reaches out instead: it wakes and goes home, leaving more glints and a mark on camp's tally wall.</p>
    <h5>Health</h5><p>The glaze creeps up your hands as you are hurt. At zero you go quiet. <b>Unbroken mode</b> in Settings makes the road gentler if you want to see more of it.</p>`],
  ['Controls', 'Your hands', () => `${touch ? '<p><b>On a touchscreen:</b> drag anywhere on the left half to walk (the right half with buttons on the left). The round buttons are Strike, Dash, Flare, Sparkwire, your Layer power and Vesper. Tap a prompt to use it; tap to move dialogue on. Settings → Accessibility makes the buttons bigger or moves them.</p>' : ''}<table class="ctl"><thead><tr><th></th><th>Keyboard and mouse</th><th>Controller</th></tr></thead><tbody>${howRows()}</tbody></table>
    <p class="note" style="margin-top:10px">Xbox-layout controllers work as soon as you plug one in. Every action can be rebound in Controls. Menus: d-pad or stick to move, ${padG(0)} to choose, ${padG(1)} to go back.</p>`],
  ['Camp and progress', 'Between runs', () => `<ul><li><b>Pell's workbench</b>: spend glints on lasting upgrades (health, damage, flare, dash).</li><li><b>The Static's board</b>: build camp projects with scrap. More of them appear as you go further.</li><li><b>The gear case</b>: weapons, layer powers and coats.</li><li><b>The Seven Rules</b> (after the gate): run under Halcyon's own laws for a harder run that pays more.</li>
      <li><b>The tape deck and the shelf</b>: recordings and lost things you carry home.</li><li><b>The ledger</b> (${gk('map')}): the map, your gifts this run, and a journal of everything you have found.</li></ul>
    <p>Talk to everyone. A <b style="color:#ffc070">!</b> over someone means they have something new to say. The camp changes as the story moves: newcomers arrive when a Cantor falls, and the people you wake are counted on the wall.</p>`],
  ['Known issues', 'Already on our list', () => `<p>You don't need to report these. If one of them gets worse, or something else breaks, please tell us what you were doing when it happened.</p><ul>${KNOWN.map(k => `<li>${k}</li>`).join('')}</ul>`]
];
let gPage = 0;
const gk = a => inputMode === 'pad' ? O.binds.pad[a].map(padG).join(' ') : O.binds.kb[a].map(keyG).join(' ');
function howRows() {
  const K = a => O.binds.kb[a].map(keyG).join(' '), Pd = a => O.binds.pad[a].map(padG).join(' ');
  return [['Move', '<kbd>WASD</kbd> or arrows', `${padG(10)} left stick`], ['Strike', `<kbd>LMB</kbd> or ${K('strike')}`, Pd('strike')], ['Aim', 'Mouse', `${padG(11)} right stick`], ['Dash', K('dash'), Pd('dash')], ['Flare', `<kbd>RMB</kbd> or ${K('noise')}`, Pd('noise')], ['Sparkwire', `${K('spark')} or <kbd>MMB</kbd>`, Pd('spark')], ['Layer', K('layer'), Pd('layer')], ['Call Vesper', K('call'), Pd('call')], ['Talk / use', K('use'), Pd('use')], ['Ledger', K('map'), Pd('map')], ['Pause', '<kbd>Esc</kbd>', padG(9)]]
    .map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
}
function openGuide(from, page = 0) { back = from; gPage = page; S.ui('ok'); show('howto'); renderGuide(); if (from === 'hubGo') $('hBack').focus(); }
function renderGuide(keepFocus) {
  const G = GUIDE[gPage]; $('gKick').textContent = `playtest guide · ${gPage + 1} / ${GUIDE.length}`; $('gTitle').textContent = G[1]; $('gBody').innerHTML = G[2](); $('gBody').scrollTop = 0;
  $('gTabs').innerHTML = GUIDE.map((g, i) => `<button data-p="${i}" class="${i === gPage ? 'on' : ''}">${g[0]}</button>`).join('');
  $('gTabs').querySelectorAll('button').forEach(b => b.onclick = () => { gPage = +b.dataset.p; S.ui('move'); renderGuide(true); const nb = $('gTabs').querySelector(`[data-p="${gPage}"]`); if (nb) nb.focus(); });
  $('gPrev').style.visibility = gPage ? 'visible' : 'hidden'; $('gNext').style.visibility = gPage < GUIDE.length - 1 ? 'visible' : 'hidden'; $('hBack').textContent = back === 'hubGo' ? 'Start playing' : 'Done';
}
function guideFlip(d) { const n = clamp(gPage + d, 0, GUIDE.length - 1); if (n === gPage) return; const inTabs = $('gTabs').contains(document.activeElement) || !$('howto').contains(document.activeElement); gPage = n; S.ui('move'); renderGuide(); if (inTabs) { const nb = $('gTabs').querySelector(`[data-p="${gPage}"]`); if (nb) nb.focus(); } }
$('gPrev').onclick = () => { guideFlip(-1); if ($('gPrev').style.visibility === 'hidden') $('gNext').focus(); };
$('gNext').onclick = () => { guideFlip(1); if ($('gNext').style.visibility === 'hidden') $('hBack').focus(); };

/* ---------- for new players: hints the first time something happens, and a journal that fills in ---------- */
const HINTS = {
  camp: ['The camp', () => `Walk with ${gl('move')}. Talk and use things with ${gl('use')}. The ledger (${gl('map')}) has the map, your gifts and a journal.`],
  doors: ['Two doors', () => 'Each door shows what waits behind it: a gift, glints for Pell, or mending. Walk through the one you need.'],
  gift: ['Gifts', () => `A gift lasts until this run ends. See everything you carry in the ledger (${gl('map')}).`],
  tones: ['Glints', () => 'Glints come home with you, even if you fall. Spend them at Pell\'s bench.'],
  reward: ['Rewards', () => 'What a door promised waits in the room once it\'s clear. Walk into it to take it, then the doors open.'],
  scrap: ['Scrap', () => 'Scrap is for the camp. Pin it on the Static\'s board by the map to build things that stay.'],
  grave: ['Lit stones', () => 'A lit stone glows brighter when you come near, then a Stilled gets up in front of it. Keep moving, or fight on your own terms.'],
  robe: ['The robe', () => `Walk over Orsolo's robe to take it: more damage, but Hollis gets hold of you sooner. Or leave it and walk on.`],
  kite: ['Kites', () => `The Cantors look out through them. Keep moving so the violet ring can't settle on you, or the kite tells Hollis where you are. Strike it when it stoops, or Flare (${gl('noise')}) to knock it out of the air.`],
  moth: ['Lantern Moths', () => `They spit hush at your lamp. Close in fast, Flare (${gl('noise')}) to burn their shots out of the air, or strike a shot to send it back.`],
  warden: ['Bellwardens', () => `Slow, and they hit hard. When the ground under them goes violet, dash (${gl('dash')}) out.`],
  pool: ['Hush pools', () => 'They drink sound. Standing in one slows you and wears you down. Dash across, never stand.'],
  bell: ['Bells', () => 'When a bell swings, its ring is coming. The ring hurts the Stilled too, so lure them in.'],
  vent: ['Hush vents', () => `A grate glows violet, then breathes out hush. Step off it, or dash (${gl('dash')}) through. It hurts the Stilled too.`],
  drip: ['Falling glaze', () => 'Pale circles on the Stair mark where glaze is about to land. Move, or pull the Stilled under it.'],
  ear: ['Listening ears', () => 'The ears in the walls hear you strike. When one glows, it spits hush back. Fight away from them.'],
  layer: ['Layers', () => `Ode's body is layers: an echo, a coat, a shadow, a glaze. Press ${gl('layer')} to use one. Two Echoes lets your echoes strike with you. Find more at the gear case.`],
  offbeat: ['Flicker', () => `You dashed through that blow at the last instant. Time slips for a moment, and your next strike is a sure double.`],
  shatter: ['Shatter', () => 'A finisher on a stunned or seized Stilled that is already cracked breaks it outright.'],
  fullvol: ['Blaze', () => `Hold Flare (${gl('noise')}) for half a second, then let go. Wider, harder, longer stun, longer to recharge.`],
  spark: ['Sparkwire', () => `Throw it with ${gl('spark')}. It sticks in a Stilled and crackles, and the current jumps to anyone close. Two coils, and they wind back on their own.`],
  lowhp: ['Porcelain', () => `Your hands are going white. Back off, Flare (${gl('noise')}) for space, and look for a door marked MEND.`],
  boss: ['Cantor Orsolo', () => `When he hums a ring, Flare (${gl('noise')}): it burns the ring away. When he rings a bell, find the gap in the ring and stand in it.`],
  dark: ['Lamps out', () => 'Orsolo has put the lamps out. Stay in the pools of light: the dark hurts and slows you. The pools drift; go with them.'],
  sweep: ['The procession', () => `Walls of hush march down the court. Each has one gap: get to it, or dash (${gl('dash')}) through the wall as it passes.`],
  star: ['The star', () => 'Lines of the star in the floor brighten before the hum runs through them. Step off the bright ones.'],
  clapper: ['The clapper', () => `Vell swings a bell's clapper round the deck like a spoke. Keep moving the way it turns, or dash (${gl('dash')}) through it.`],
  lanterns: ['Lantern stones', () => 'While any of the four lantern stones burns, Mereth takes a third of the harm. Break them all and she staggers, open to you.'],
  burrow: ['Under the garden', () => 'A mark on the ground hunts you, then stops for a breath before she comes up through it. Move when it stops. After the third, she is open.'],
  rise: ['Hollis rises', () => 'Out of reach, he hangs from three string anchors while the stillness closes in from the edges. Break all three and he falls, open to you.'],
  signal: ['The beacon', () => 'An old signal beacon, cold. Strike it to light it. The Static will see it, and send something over the wall into the next room.'],
  kilns: ['Her kilns', () => 'While any of Corra\'s three kilns burns, she takes a third of the damage and the floor under you fires. Break the kilns first.'],
  coats: ['Three coats', () => 'Corra glazes herself. Every coat takes three strikes to crack off, and very little gets through until the last one goes. Then she is open. She will coat herself again.'],
  sneak: ['He never heard you', () => 'Aurel goes where he last heard you, not where you are. A ring on the floor shows where he thinks you are. Go quiet (no strikes, no dashes, no Flare), let him lose you, and your next strike from the silence lands more than twice as hard and staggers him.'],
  greatEars: ['The great ears', () => `While any of the four great ears stands, Aurel takes a third of the harm, hears you from farther, and the nearest ear spits hush at every sound you make. Breaking them is loud. A coil of Sparkwire (${gl('spark')}) buzzing on the floor makes him go after it instead.`],
  song: ['His song', () => 'Unbandaged, Aurel sings: a pale ring spreads from him, and wherever it passes over you he hears you, however quiet. Dash through it as it passes.'],
  rules: ['Her rules', () => `Ismay lays a rule on you and a ring closes around your feet. Break it before the ring does: dash twice through KEEP STILL, Flare (${gl('flare')}) through KEEP YOUR TEETH TOGETHER, strike her three times through KILL THE LIGHT, strike one of the line through STAND IN LINE. A broken rule cracks her open. A kept one mends her.`],
  council: ['The council', () => 'One third down, every seat whose Cantor still sits throws a verdict across the floor. Silence the other Cantors first and the seats stay dark.'],
  throat: ['A glazed throat', () => 'Caught in Corra\'s pale cone, your throat glazes: no Flare and no Spark for a few seconds. Dash out of the cone before it lands.'],
  binder: ['Wirebinders', () => 'White-robed Stilled with teal wire. When one draws its arm back, the wire comes along the line. Caught, Ode can go no further than the wire: strike the binder, or dash against the wire twice, to snap it.'],
  glazer: ['Glazers', () => 'Stilled who lob porcelain from a distance. Their shots glaze your legs and slow you. Strike the shots back, or close in.'],
  snuffer: ['Snuffers', () => 'Grey Stilled with long poles. A violet thread from one shields another Stilled: it takes half damage until the Snuffer goes down. Their smoke slows you. Kill them first.'],
  penitent: ['Penitents', () => `Thin, fast Stilled that crouch, then throw themselves at you. When one crouches, dash (${gl('dash')}) sideways.`],
  vesper: ['Vesper', () => `The dragon gauge is full. Call Vesper with ${gl('call')}: it fights beside you for a while, then flies home.`],
  cling: ['A Penitent holds on', () => `It's on your back and it won't let go. Strike or dash (${gl('dash')}) three times to shake it off, or Flare to burn it off.`],
  wake: ['Wake them', () => `A warm ring means a Stilled is nearly woken and stunned. Strike next to it and Ode reaches out instead of breaking it: it wakes, goes home, and leaves more glints.`],
  pull: ['The hold', () => `Hollis is pulling you back. Dash (${gl('dash')}) to tear free. A Flare (${gl('noise')}) loosens the hold for a while.`],
  meet: ['Someone from camp', () => 'One of the Static came in after you. Walk up to them: they have a story, and a gift of their own.'],
  unbroken: ['Unbroken mode', () => 'If Halcyon is too much right now, Unbroken mode in Settings makes you sturdier every time you fall. Turn it off any time.']
};
// lore: what Halcyon was, told the first time Ode meets each part of it. Shown even with hints off,
// once each, and kept in the journal under Lore. s: where it comes from; t: the lore; tip: what it means in a fight
const LORE = [
  { id: 'lo_d1', n: 'The Quiet Market', s: 'district one', t: 'On the last loud night, lampbearers lit forty lamps from here to the fountain so people would know the way out. The morning after the Hush the Cantors nailed every stall shut. Stall nine has never been opened.', tip: 'The stalls still stop a moth\'s spit. Fight from behind them.' },
  { id: 'lo_d2', n: 'The Hushed Stair', s: 'district two', t: 'The Cantors climbed these steps to their towers every evening, and the hush they carried dripped off their robes. It pooled. It is still pooling.', tip: 'Dash across the pools. Never stand in one.' },
  { id: 'lo_d3', n: 'The Bellyard', s: 'district three', t: 'Every bell here was tuned by hand, by apprentices. One of them hung the bell that rang the night of the Hush. Nobody out here says who.', tip: 'A bell doesn\'t care who stands near it. Bring the Stilled under the swing.' },
  { id: 'lo_d4', n: 'The Listening Halls', s: 'district four', t: 'The porcelain ears are older than the Cantors. Someone built them to hear the whole city at once. Now they only listen for a strike, and Hollis listens through them.', tip: 'When an ear glows, it answers. Fight out of its line.' },
  { id: 'lo_gate', n: "Orsolo's gate", s: 'the north wall', t: 'Before he was a Cantor, Orsolo led the Halcyon Youth Choir: forty voices on one note. He still beats time with one finger when he sings the ring.', tip: 'When his finger lifts, the ring is coming. Flare.' },
  { id: 'lo_vell', n: 'Vell', s: 'the Bellyard', t: 'Vell was the apprentice who hung the bell that rang the night of the Hush. The Cantors gave him every bell in the yard for it. He has never once let one go quiet.', tip: 'His swings are marked on the deck before they land. Stand behind him.' },
  { id: 'lo_she', n: '"She is cold"', s: 'the Honoured Garden', t: 'The great tomb in the oldest ring has a figure lying on it and no name cut in it. It was the first stone in the garden, lit before the Hush, before there was a Stillness to go to. Mereth was a gardener then, and whoever lies there was the reason she started lighting stones. She has lit one for everyone since, so the first would not be alone in the dark. When she says "she is cold", that is who she means.', tip: 'Break her lantern stones and the garden goes dark. That is when she comes for you herself.' },
  { id: 'lo_fell', n: 'Where you fell', s: 'Halcyon', t: 'The Static pull Ode out before the hush can keep them, but they cannot carry everything. Whatever Ode was holding stays where it dropped: the torch, a few glints, the letter half written. The Stilled walk round it. Nobody in Halcyon picks up a thing that is still lit.', tip: 'The place you last fell is marked on your next run. Go back for it.' },
  { id: 'lo_aurel', n: 'Aurel', s: 'the Listening Halls', t: 'Aurel built the great ears, before the Hush, so the Halls could hear the whole city at once and nobody would ever call for help unheard. After the Hush he listened for something else. He took his own eyes, so nothing would distract him from the hum.', tip: 'With Aurel silent, his ear-horn can be worn from camp.' },
  { id: 'lo_ismay', n: 'Ismay', s: 'the Seven Seats', t: 'Ismay taught the children of Halcyon to read, before the Hush. Afterwards she taught them seven rules instead, at night, in their sleep, one a year. Most of the city cannot remember learning them. They only remember that they know.', tip: 'With Ismay silent, her red pencil can be worn from camp.' },
  { id: 'lo_corra', n: 'Corra', s: 'the Glazeworks', t: 'Corra fired the glass for every street lamp in the city, the night before the Hush. The next morning she was asked to fire the people instead. She said yes because she thought glaze was a kindness: nothing glazed ever cracks.', tip: 'With Corra silent, her ladle-chip can be worn from camp.' },
  { id: 'lo_mereth', n: 'Mereth', s: 'the Honoured Garden', t: 'Mereth tended the garden before it had a single grave in it. She lights a stone for everyone who goes still, and talks to them in the evenings. She thinks of it as company.', tip: 'Her lanterns follow you slowly. Lead them away and let them burn out.' },
  { id: 'lo_tally', n: 'The tally wall', s: 'camp', t: 'The Static never counted the ones they lost. Calder decided to count the ones Ode brings back instead, a mark for each, five to a group, in salt that will outlast the camp.', tip: 'Wake a Stilled instead of breaking it: strike next to one that is stunned and nearly woken.' },
  { id: 'lo_settlers', n: 'The newcomers', s: 'camp', t: 'Every time a Cantor falls, the hum thins in that part of the city, and a few people wake up enough to walk. Most walk toward the only light on the Saltreach: the Static\'s fire.', tip: 'More come when another Cantor falls. Listen to them.' },
  { id: 'lo_relics', n: 'What the Cantors left', s: 'camp', t: 'The Static keep what Ode carries out: the Cantors\' things, laid on a table of salt stone. Calder says it is so nobody forgets they were people. Pell says it is so nobody forgets they can fall.', tip: 'Some of them can be put to use: look at the camp projects.' },
  { id: 'lo_chart', n: "Sable's chart", s: 'camp', t: 'Sable never drew Halcyon before. She said a map of a cage is still a cage. Now she draws it as Ode walks it, and rubs out what the Static take back.', tip: 'Teal is walked. Violet is a Cantor\'s seat.' },
  { id: 'lo_tower2', n: 'The lookout', s: 'camp', t: 'From the platform you can see the Spire, the north wall, and the Bellyard\'s frames against the sky. On still nights you can see which windows are lit, and those people are awake.', tip: 'Wardens pay half again more glints while the lookout stands.' },
  { id: 'lo_cairn', n: 'The cairn', s: 'camp', t: 'Nobody started it. Someone put down a stone for their brother, and somebody else put one beside it. The candles came later, from the gardeners.', tip: 'Every Stilled you wake leaves 2 more glints while the cairn stands.' },
  { id: 'lo_hum', n: 'The hum', s: 'all of Halcyon', t: 'One note. The Cantors tuned the whole city to it while it slept, on the night of the Hush. Every Stilled is still holding it. It wipes your memory a little every night you spend inside.', tip: 'Anything that isn\'t the note, they come for. Make them come to you.' },
  { id: 'lo_tags', n: 'Words on the walls', s: 'the Static', t: 'The Static paint where the Cantors will have to read it. The Cantors glaze over it. The Static paint it again. Some of the handwriting is Ode\'s.', tip: 'Ode\'s letters hide in every district, two to each. Bring them home.' },
  { id: 'lo_echo', n: 'Two echoes', s: 'everyone in Halcyon', t: 'Everyone in the city carries two echoes: the self of a moment ago, and the moment before that. The Cantors use them to keep people in line. Ode\'s follow half a beat behind.', tip: 'Two Echoes lets the echoes strike with you. Every layer you carry is a weapon.' },
  { id: 'lo_stilled', n: 'What breaks', s: 'the Stilled', t: 'They were vendors, lamplighters, choir kids. When one breaks there is no body. Just glaze, and whatever they were holding.', tip: 'What they were carrying sometimes stays on the ground. The shelf at camp keeps it.' },
  { id: 'lo_noise', n: 'The torch', s: 'what the glaze can\'t hold', t: 'Glaze sets in the dark and the quiet. A lampbearer\'s flame is the one thing it can\'t keep, which is why the Cantors hunt every lamp still lit after curfew.', tip: 'A Flare burns rings and spit out of the air. Hold it in for a Blaze.' },
  { id: 'lo_moth', n: 'Lantern moths', s: 'the curfew', t: 'After the Hush the Cantors bred moths to find any lamp still lit after curfew. They don\'t bite. They spit quiet.', tip: 'Strike their spit and it flies back at them. Or Flare it out of the air.' },
  { id: 'lo_warden', n: 'Bellwardens', s: 'the ringers', t: 'Bell-ringers, once. Their hands are glazed to the rope, and they carry the whole weight of the ring on their backs. That is why they are slow.', tip: 'When both arms lift, the ground goes violet. Be anywhere else.' },
  { id: 'lo_hands', n: 'Porcelain hands', s: 'the Stillness', t: 'The Stillness starts at the fingers. The glaze comes off by the fire, but it leaves lines, and the lines don\'t fade. Pell\'s wire slows it. That\'s the theory.', tip: 'Wire for your hands at Pell\'s bench means more of you comes back each time.' },
  { id: 'lo_salt', n: 'The Saltreach', s: 'outside the wall', t: 'The river farms went to salt the year of the Hush. Nothing grows out here, so nothing out here has been tuned. Kesh lives in the salt. So, sometimes, does a dragon.', tip: 'Scrap from inside builds things at camp that stay. Pin it on the board.' },
  { id: 'lo_tower', n: 'The signal tower', s: 'the Static\'s lamp', t: 'Every night the Static light a lamp on the roof of the old signal tower, so anyone still awake inside knows which way is out. The Cantors have never found who lights it.', tip: 'The radio at camp picks up the night out there.' },
  { id: 'lo_wake', n: 'Woken', s: 'what a hand on the glaze does', t: 'Lampbearers used to say the Stillness is only a glaze, and glaze is thin. Most people they reached never remembered them. They went home, and lit a lamp, and didn\'t know why.', tip: 'A warm ring under a stunned, nearly woken Stilled: strike beside it to wake it instead.' },
  { id: 'lo_glint', n: 'Glints', s: 'what a woken Stilled lets go', t: 'The Stillness doesn\'t take the light out of a person. It folds it up small and glazes over it. When the glaze breaks, the light comes loose as a glint and goes looking for the nearest lamp. That\'s you.', tip: 'Glints come home even if you fall. Pell, Sable and the gear case take them.' },
  { id: 'lo_seven', n: 'The seven', s: 'the Cantors', t: 'Orsolo was the second of seven Cantors. Hollis is the first. They all want the same thing, a city where nobody has to feel anything. Hollis just means it most.', tip: 'Every gate that breaks, Hollis hears.' },
  { id: 'lo_hold', n: 'The hold', s: 'Hollis', t: 'The deeper Ode goes, the closer Hollis gets. The wires under the skin tighten, the porcelain climbs, and the voice says stay. That is how it took Ode the first time.', tip: 'When the wires pull you back, dash to tear free. A Flare loosens the hold.' },
  { id: 'lo_uncalled', n: 'Uncalled', s: 'the dragon', t: 'Vesper is called with fire, the way a signal is. But once in a while, when Ode is nearly out, it comes anyway, with nobody calling. Calder says the dragon has been listening to lamps go out for a long time, and knows the sound.', tip: 'Once a run, when your health drops low, Vesper may come on its own. You cannot make it happen. Your own dragon gauge is kept.' },
  { id: 'lo_vesper', n: 'Vesper', s: 'the dragon', t: 'The first time, Hollis had Ode completely. Then teal fire, wings over the Listening Halls, and something huge carried Ode over the wall. Calder calls the dragon Vesper. It only comes when you burn bright enough.', tip: 'Fill the dragon gauge by fighting, then call Vesper. It fights beside you for a while.' },
  { id: 'lo_kite', n: 'Kites', s: 'the Cantors\' eyes', t: 'Carrion birds, pale as the glaze. The Cantors look out through them, which is how Hollis always seems to know where a lampbearer is. The Static paint kites on the signal tower anyway: a kite that falls inside the wall is let go, and flies out over the salt with its eyes gone warm.', tip: 'Keep moving so its ring can\'t settle on you. Strike it when it stoops.' },
  { id: 'lo_honoured', n: 'The Honoured', s: 'the stones', t: 'The first people to go quiet, before the Hush, went willingly. Halcyon buried them under stones it keeps lit with violet, and calls them the Honoured. When a Cantor needs more hands, the Honoured get up.', tip: 'Each Honoured stands on its stone. Wake one and the stone goes out.' },
  { id: 'lo_robe', n: 'The robe', s: 'Orsolo', t: 'Calder says every Cantor was somebody who came to tear them down. They won, and somebody handed them the robe, and it fit. Orsolo led a choir. Hollis, nobody remembers.', tip: 'Wear the robe and you hit like a Cantor. Hollis will feel you in it.' },
  { id: 'lo_whet', n: 'The whetstone', s: 'the island past the strait', t: 'Out beyond the Saltreach a narrow strait of brine cuts off an island where nothing is ever quiet: wind, surf, gulls, rock grinding on rock. Calder says it makes weapons of people. Kesh swims it alone and comes back with its antlers glowing, and once with this stone.', tip: "Bring scrap to the whetstone once you carry Kesh's antlers." },
  { id: 'lo_inner', n: 'The inner city', s: 'past the gate', t: 'The Static always said the north gate was the way out. It isn\'t. It\'s the way in, to where the Cantors live. Ode could walk back to the salt from here. Ode doesn\'t.', tip: 'Every room past the gate is harder. Gifts and glints come home either way.' },
  { id: 'lo_d6', n: 'The Glazeworks', s: 'district six', t: 'This is where it is made: clay from the river farms, fired in the kilns, ground and boiled into glaze. The workers were the first people Hollis stilled, so they would not mind the work.', tip: 'Stay out of the vats. Pull the Stilled into the flues.' },
  { id: 'lo_d7', n: 'The Honoured Garden', s: 'district seven', t: 'The first ones to go quiet went willingly, and the Cantors buried them like heroes. Their stones are kept lit so the city remembers what a good citizen looks like. A good citizen lies down.', tip: 'A lit stone gets up when you come near. Watch for the glow brightening.' },
  { id: 'lo_d8', n: 'The Seven Seats', s: 'district eight', t: 'The council of the Cantors meets here, seven seats round a dais. Orsolo\'s is in pieces now. Nobody has swept them up. The others are still warm.', tip: 'The ears hear every blow. Keep your fights short.' },
  { id: 'lo_spire', n: 'The Spire', s: 'the top of the city', t: 'The strings that hold Halcyon still all run up here, to one pair of hands. Calder says that if those hands ever open, the whole city will make a sound at once.', tip: 'Hollis calls kites and the Honoured when hurt. Save a Flare for them.' },
  { id: 'lo_rules', n: 'The Seven Rules', s: 'the stone by the gate', t: 'Every Halcyon child learns them by heart: speak softly, wear the grey, gather together, no lamp after dark, bow to the Seven, keep still, mind the Eyes. The Static cut them into a stone and kept it. Not to obey. To remember exactly what they broke.', tip: 'Choose rules at the stone before a run. Each one makes Halcyon harder and pays more glints.' },
  { id: 'lo_rules3', n: 'Living by the rules', s: 'the stone by the gate', t: 'Calder says the rules were never the cruel part. The cruel part was how reasonable each one sounded on its own. Speak softly: who could argue? Keep still: it\'s only for a while. It\'s only when you stack them that you see the shape they make. A cell.', tip: 'You won under three rules or more.' },
  { id: 'lo_rules7', n: 'All seven, broken', s: 'the stone by the gate', t: 'You walked into Halcyon wearing every rule it ever made, and walked out the top. Somewhere in the Seven Seats there is an eighth seat nobody talks about, for the one who keeps all the rules perfectly. It has always been empty. It still is.', tip: 'You won under all seven rules.' },
  { id: 'lo_deflect', n: 'Turning it back', s: 'lampbearers', t: 'The old lampbearers swatted hush out of the air with their torches. Light doesn\'t carry quiet. It throws it back.', tip: 'Strike a moth\'s spit or an ear\'s shot just before it hits, and it flies back at them.' }
];
for (const L of LORE) HINTS[L.id] = [L.n, () => `${L.t} <i>${L.tip}</i>`];
function lore(id) { if (save.hints.includes(id) || hintQ.includes(id)) return; jUnlock(id); save.hints.push(id); store(); if (O.hints) hintQ.push(id); }
const HINT_J = { wake: 'm_wake', cling: 'penitent', moth: 'moth', warden: 'warden', pool: 'pool', bell: 'bell', boss: 'orsolo', vent: 'vent', drip: 'drip', ear: 'ear', glazer: 'glazer', snuffer: 'snuffer', penitent: 'penitent', vesper: 'vesper', pull: 'hold', clapper: 'vell', lanterns: 'mereth', burrow: 'mereth' };
let hintQ = [], hintT = 0;
function hint(id, force) {
  if (HINT_J[id]) jUnlock(HINT_J[id]);
  if (force) { hintQ.unshift(id); return; }
  if (!O.hints || save.hints.includes(id) || hintQ.includes(id) || touch && id === 'camp') return;
  save.hints.push(id); store(); hintQ.push(id);
}
function hintFrame(dt) {
  const el = $('hint'), scr = curScreen(), free = !scr || scr === 'hub' || scr === 'boon';
  const CAMPH = ['camp', 'unbroken', 'lo_hands', 'lo_salt', 'lo_tower', 'lo_seven', 'lo_vesper']; if (hintCur && CAMPH.includes(hintCur) && !atCamp()) hintT = Math.min(hintT, 1e-3); if (!atCamp()) hintQ = hintQ.filter(h => { if (!CAMPH.includes(h)) return true; save.hints.splice(save.hints.indexOf(h), 1); return false; });
  if (hintT > 0) { const vis = free && !talk; el.classList.toggle('hidden', !vis); if (vis) hintT -= dt; if (hintT <= 0 || (!O.hints && !/^(pg|lo)/.test(hintCur))) { el.classList.add('hidden'); hintT = 0; hintCur = null; } return; }
  if (!hintQ.length || !free || talk || state === 'title' || (banner && (banner.a || atCamp()))) return;
  // out in Halcyon every note is a small tag in the corner that never covers the fight: lore and letters just name
  // themselves (the full text waits in the journal), tips keep one short line. Only the camp gets the full card.
  const id = hintCur = hintQ.shift(), h = HINTS[id], story = /^(pg|lo)/.test(id), mini = !atCamp() || story;
  el.classList.toggle('lyr', id.startsWith('pg')); el.classList.toggle('lore', id.startsWith('lo')); el.classList.toggle('mini', mini);
  $('hintT').textContent = h[0]; $('hintP').innerHTML = mini && story ? (gl('map') ? `In the journal (${gl('map')})` : 'In the journal: tap Map') : h[1]();
  el.classList.remove('hidden'); hintT = mini ? (story ? 3 : 5) : (story ? 11 : 7); if (!mini) S.blip(1.6);
}
const JOURNAL = [
  { id: 'ode', g: 'People', n: 'Ode', s: 'that\'s you', t: 'Woke up at the Static\'s fire with porcelain on both hands and the city still humming in their ears. Keeps going back in.', tip: 'Strike three times in a row for a slam. Dash through danger. Save Noise for when you are boxed in.' },
  { id: 'calder', g: 'People', n: 'Calder', s: 'keeper of the fire', t: 'Calder keeps the Static\'s fire lit out on the Saltreach and remembers more of Halcyon than anyone will say.', tip: 'Talk to Calder after a run. If you fell to something, Calder usually knows how it works.' },
  { id: 'pell', g: 'People', n: 'Pell', s: 'wire and lamps', t: 'Keeps the Static\'s wire straight and their lamps lit. Made Ode\'s torch cage from a lantern frame and keeps the flame fed.', tip: 'Spend tones at Pell\'s bench. What Pell makes lasts for every run after.' },
  { id: 'saltwire', g: 'Places', n: 'The signal tower', s: 'the Static\'s lamp', t: 'Every night the Static climb the old signal tower and light the lamp on its roof, so anyone still awake in Halcyon knows which way is out. The Cantors have never found who lights it.', tip: 'The radio at camp picks up the night. Pick a track on the radio at camp.' },
  { id: 'w_rattle', g: 'Weapons', n: 'The Torch', s: 'a lampbearer\'s torch', t: 'Lampbearers carried torches through Halcyon on the last loud night, so people would know the way out. Ode\'s burns teal, and the hush has never once put it out. Nobody knows why. Calder says not to ask it.', tip: 'Three swings; the third is a slam that cracks the floor.' },
  { id: 'w_mic', g: 'Weapons', n: 'The Wick Pike', s: 'lamplighter\'s pike', t: 'Lamplighters used these poles to reach the market lamps. The Static ground the hooks into blades and lashed a wick behind them.', tip: 'Long, narrow jabs. Keep your distance and let the third hit spin.' },
  { id: 'w_cym', g: 'Weapons', n: 'The Wire Hooks', s: 'salt-iron and signal wire', t: 'Pell forged them from salt-iron and wound them on signal wire, so the Static could climb the wall at night. They work just as well on the Stilled.', tip: 'Stay close and keep raking. The fourth hit flings a hook that reels back to you.' },
  { id: 'w_bass', g: 'Weapons', n: 'The Bellbreaker', s: 'a bell\'s clapper', t: 'Torn out of a Bellyard bell the night the Static first broke in. A bell without its clapper can\'t ring anyone still.', tip: 'Slow. Sweep to clear space, then smash: the shockwave reaches whoever the blow missed.' },
  { id: 'w_horns', g: 'Weapons', n: "Kesh's antlers", s: 'salt crystal', t: 'Kesh broke off its own antlers and pushed them into Ode\'s hands. Salt from outside the wall is the one thing the glaze can\'t take, and the Cantors are mostly glaze now.', tip: 'Fast twin slashes. Double damage to Cantors, half again to Bellwardens.' },
  { id: 'ly_encore', g: 'Layers', n: 'Two Echoes', s: 'the echo layer', t: 'Everyone in Halcyon carries two echoes: the self of a moment ago, and the moment before that. The Cantors use them to keep people in line. Ode learned to let them out.', tip: 'Pop it before a big combo. Each echo repeats every strike from where it stands.' },
  { id: 'ly_slip', g: 'Layers', n: 'Slip', s: 'the identity layer', t: 'The coat, the name, the face the city knows. Drop them and the Stilled look straight through you.', tip: 'Slip past a crowd, pick the one you want, hit it three times as hard.' },
  { id: 'ly_shade', g: 'Layers', n: 'Shadow Walk', s: 'the shadow layer', t: 'Under the glaze of Halcyon every shadow runs into every other. Ode can step down into theirs and walk there.', tip: 'Walk under a ring or a slam, then rise in the middle of them.' },
  { id: 'ly_glaze', g: 'Layers', n: 'Glaze Turn', s: 'the control layer', t: "The wire and porcelain the Cantors lay over people. After the gate, Ode knows how it's done, and can do it back. It costs a little of their own hands each time.", tip: 'Seized Stilled take 50% more damage. Even Orsolo stops singing for a moment.' },
  { id: 'm_offbeat', g: 'Moves', n: 'Flicker', s: 'a dodge', t: 'Lampbearers say a flame is never quite where it seems. Dash through a blow at the very last instant and Ode gutters like a flame: time slips, and your next strike is a sure double.', tip: 'Dash into an attack as it lands, not away from it.' },
  { id: 'm_full', g: 'Moves', n: 'Blaze', s: 'a held flare', t: 'Hold the torch up and let the flame climb, then let it go all at once. It reaches half again as far, burns harder, and stuns for longer.', tip: 'Hold Flare for half a second; the ring turns gold when it is ready.' },
  { id: 'm_short', g: 'Moves', n: 'Short circuit', s: 'the Sparkwire', t: 'Out of coils? Throw anyway. Every coil still crackling in the room goes off at once.', tip: 'Stick both coils in a crowd, then throw a third time.' },
  { id: 'm_shatter', g: 'Moves', n: 'Shatter', s: 'a finisher', t: 'A cracked Stilled that cannot move is very nearly free. One heavy blow finishes the job.', tip: 'Stun with a Flare or seize with Glaze Turn, then land a finisher.' },
  { id: 'lunge', g: 'Moves', n: 'Dash strike', s: 'every weapon', t: 'Strike straight out of a dash and Ode lunges, low, with everything behind the blow.', tip: 'Dash in, strike at once. It hits harder than anything but a finisher.' },
  { id: 'm_deflect', g: 'Moves', n: 'Turning it back', s: 'every weapon', t: 'Light doesn\'t carry hush. Swat a shot out of the air just before it hits and it flies back at the nearest foe, harder than it came.', tip: 'Strike moth spit, ear shots and glaze lobs. Mirror Plate makes it hurt.' },
  { id: 'm_double', g: 'Moves', n: 'Double dash', s: 'two charges', t: 'Ode can dash twice before the dashes need to recharge. Sable taught them: never stop at one.', tip: 'Dash, dash again, and you\'re out of almost anything.' },
  { id: 'm_wake', g: 'Moves', n: 'Waking', s: 'reaching instead of breaking', t: 'Every Stilled was somebody. Crack the glaze far enough, knock them senseless, and a bare hand on the porcelain is enough. They kneel, look up, and go home.', tip: 'Below a quarter of their glaze and stunned (Flare, a stagger, a knockdown), a warm ring shows. Strike beside it. Waking heals 6 and doubles the glints.' },
  { id: 'hollis_strings', g: 'Foes', n: 'Hollis\'s strings', s: 'Orsolo, second half', t: 'Half way down, Orsolo stops fighting his own fight. Hollis lifts him by the wrists and the back of the neck and walks him. He moves on the count now, and Hollis reels you in to meet his hum.', tip: 'When Orsolo points and the floor goes quiet, Hollis is about to reel you in. Dash or Flare against the string, and be ready for the ring at the end of it.' },
  { id: 'm_flurry', g: 'Moves', n: 'Ember Flurry', s: 'rank 2, the Torch', t: 'Two cuts, a breath, then three more so fast the torch leaves one long smear of light. The last one shoves.', tip: 'With the Torch: strike, strike, wait a beat, strike.' },
  { id: 'm_light', g: 'Moves', n: 'The Lighthouse', s: 'rank 4', t: 'Calder taught it with a lamp on a pole: hold the light in, let it out all at once. Everything around Ode gets cut and thrown.', tip: 'Hold strike until the flash, then let go.' },
  { id: 'm_comet', g: 'Moves', n: 'The Comet', s: 'a double-dash strike', t: 'Two dashes and a strike: Ode leaps and comes down torch-first, and the floor catches teal fire.', tip: 'Dash twice, then strike at once.' },
  { id: 'vesper', g: 'People', n: 'Vesper', s: 'the dragon', t: 'The dragon that tore Ode out of Hollis\'s hold the first time and carried them over the wall. It lives somewhere out in the salt, and comes back when Ode burns bright enough.', tip: 'Fight to fill the gauge, then call Vesper. It dives on whatever is nearest you.' },
  { id: 'sable', g: 'People', n: 'Sable', s: 'the static · courier', t: 'Sable runs messages in and out of Halcyon through the drains, and has never once been seen. Taught Ode to dash twice. Keeps a satchel of everything worth knowing.', tip: 'Sable\'s post sells upgrades for your feet and your pockets.' },
  { id: 'kesh', g: 'People', n: 'Kesh', s: 'a creature of the salt', t: 'Small, grey, antlers like frost. Kesh chose Ode, and Calder says that matters more than anything any of them can do.', tip: 'Kesh will give Ode something, when Ode has faced a Cantor.' },
  { id: 'wardens', g: 'Foes', n: 'Wardens', s: 'behind the skull doors', t: 'Every district has one: a Stilled the Cantors have watched so long it grew to fill the attention. The Porter, the Stair-Keeper, the Great Bellwarden, the First Penitent, the Kiln Mother, the Sexton, the Usher. They wait behind doors marked with a skull, off the main road.', tip: 'A Warden calls for help every few seconds. From half health it rages and breathes rings of hush: watch for the violet disc under it. It pays glints and a gift.' },
  { id: 'snuffer', g: 'Foes', n: 'Snuffers', s: 'the hushed', t: 'After dark, Halcyon sends them down every street to put out every lamp, one by one, with a brass cup on a long pole. The smoke is the last of the light, and it is heavy. They were lamplighters once. Some of them still stop at the signal tower and look up.', tip: 'Their thread halves the damage the Stilled it holds takes. Break the thread by killing the Snuffer.' },
  { id: 'glazer', g: 'Foes', n: 'Glazers', s: 'the hushed', t: 'Stilled that were potters once. They lob wet porcelain that sets on whatever it touches.', tip: 'Their shots slow you. Strike them back.' },
  { id: 'penitent', g: 'Foes', n: 'Penitents', s: 'the hushed', t: 'Stilled so far gone they throw their whole bodies at anything loud, over and over.', tip: 'When one crouches, dash sideways. They are light: one finisher breaks them.' },
  { id: 'binder', g: 'Foes', n: 'Wirebinders', s: 'the hushed', t: 'The robe was white, the wire was teal. Past the gate, Halcyon dresses some of the Stilled in white and gives them the Static\'s own radio wire, stolen off the towers, to tie the loud ones down with. The wires of the damned, Pell calls it.', tip: 'Out of the line when its arm goes back. Caught: hit the binder, or dash against the wire twice.' },
  { id: 'hold', g: 'Foes', n: 'The hold', s: 'Hollis', t: 'The First Cantor\'s grip on Ode. It tightens the deeper Ode goes: slower feet, whiter hands, and the wires that pull Ode back toward the dark.', tip: 'Dash to tear free of a pull. A Flare loosens the hold.' },
  { id: 'stilled', g: 'Foes', n: 'The Stilled', s: 'the hushed', t: 'People Halcyon made quiet. They walk the streets glazed white and come at anything that makes a sound.', tip: 'They come in crowds. Keep moving, and slam them into each other.' },
  { id: 'moth', g: 'Foes', n: 'Lantern Moths', s: 'drawn to light', t: 'Pale moths that follow lamplight and spit violet hush at it.', tip: 'A Flare blinds them and burns what they spat out of the air. Close in fast.' },
  { id: 'warden', g: 'Foes', n: 'Bellwardens', s: 'carriers of the ring', t: 'They carry the whole weight of the ring, so they move slowly and hit like a bell.', tip: 'When they lift both arms the ground goes violet. Be anywhere else.' },
  { id: 'orsolo', g: 'Foes', n: 'Cantor Orsolo', s: 'keeper of the north gate', t: 'The second of the seven Cantors. Talks as if he is doing you a kindness, and believes it.', tip: 'Flare when he sings. It breaks the ring before it reaches you.' },
  { id: 'vell', g: 'Foes', n: 'Cantor Vell', s: 'the Ringer, keeper of the Bellyard', t: 'The fourth of the seven Cantors. Big, loud, cheerful, and deaf in one ear from the bells. Fights with a hand bell and rings the four great bells of the belfry from across the deck.', tip: 'Every swing is marked first. In the end he swings the clapper round the deck: move with it.' },
  { id: 'aurel', g: 'Foes', n: 'Cantor Aurel', s: 'the Listener, keeper of the Listening Halls', t: 'The third of the seven Cantors. Blind, by his own hand. He wears a brass ear-horn and a collar of little porcelain ears, and he can hear a heart from across a hall. He goes where he heard you last.', tip: 'Go quiet and let him lose you, then strike from the silence. Throw a coil on the floor to lure him. Break the great ears; they are loud to break.' },
  { id: 'ismay', g: 'Foes', n: 'Cantor Ismay', s: 'the Teacher, keeper of the Seven Seats', t: 'The seventh of the seven Cantors, and the youngest. She wrote the Seven Rules. She pins them down the front of her robe on paper slips, one under the other, the way she used to pin spelling words to the schoolroom wall.', tip: 'Break each rule she lays on you before its ring closes. Every Cantor you have already silenced is one less seat to give a verdict.' },
  { id: 'corra', g: 'Foes', n: 'Cantor Corra', s: 'keeper of the Glazeworks', t: 'The fifth of the seven Cantors. A potter. She made the glass chimneys for every lamp in Halcyon, once, and then she was asked to make something that would never crack. She glazed her own hands first, to show them it didn\'t hurt.', tip: 'Dash out of the pale cone: it glazes your throat. Break her three kilns, then crack her coats off, three strikes each.' },
  { id: 'mereth', g: 'Foes', n: 'Cantor Mereth', s: 'keeper of the Honoured Garden', t: 'The sixth of the seven Cantors. Gentle, tired, and kind in the way a locked door is kind. Carries a lantern on a staff and keeps four stones lit round her.', tip: 'Break the lantern stones to open her up. When the ground starts to hunt you, move as soon as the mark stops.' },
  { id: 'd1', g: 'Places', n: DIST[1].name, s: 'district one', t: 'Stalls under canvas, shutters pulled down, and nobody selling. ' + DIST[1].line, tip: 'Crates and stalls block shots. Use them.' },
  { id: 'd2', g: 'Places', n: DIST[2].name, s: 'district two', t: 'Wet steps climbing toward the Cantors\' towers. ' + DIST[2].line, tip: 'Dash across the pools. Never stand in them.' },
  { id: 'd3', g: 'Places', n: DIST[3].name, s: 'district three', t: 'Yards built so the Cantors could ring a whole district still. ' + DIST[3].line, tip: 'Get the Stilled between you and the bell.' },
  { id: 'hollis', g: 'Foes', n: 'Hollis', s: 'the first Cantor', t: 'Tall, pale-robed, patient. Was a lampbearer once, and carried a torch up the Spire to burn the first seat. Sat in it instead.', tip: 'Watch the floor for the violet lines. Dash through them, never along them.' },
  { id: 'd6', g: 'Places', n: DIST[6].name, s: 'district six', t: 'Beehive kilns and vats of liquid glaze. ' + DIST[6].line, tip: 'The vats drink sound like hush pools. The flues breathe on a count.' },
  { id: 'd7', g: 'Places', n: DIST[7].name, s: 'district seven', t: 'Rows of stones, some lit violet. ' + DIST[7].line, tip: 'A lit stone wakes when you come near it. Kill fast, keep moving.' },
  { id: 'd8', g: 'Places', n: DIST[8].name, s: 'district eight', t: 'Seven thrones round a dais. ' + DIST[8].line, tip: 'Ears, bells and flues, all at once. Fight in the middle.' },
  { id: 'd4', g: 'Places', n: DIST[4].name, s: 'district four', t: 'Porcelain ears older than the Cantors line the walls. ' + DIST[4].line, tip: 'Everything you have learned, all at once. Stay loud.' },
  { id: 'pool', g: 'Hazards', n: 'Hush pools', s: 'they drink sound', t: 'Still water that swallows every sound near it. Stand in one and your hands go to porcelain.', tip: 'Dashing over a pool is safe.' },
  { id: 'bell', g: 'Hazards', n: 'Tolling bells', s: 'the ring', t: 'A bell doesn\'t care who is standing near it. It swings, then tolls a ring that hurts everything it touches.', tip: 'Listen for the swell, then lure the Stilled in.' },
  { id: 'vent', g: 'Hazards', n: 'Hush vents', s: 'the city breathes', t: 'The Cantors piped their quiet under the streets. Every few breaths a grate exhales it.', tip: 'The grate glows before it breathes. Stand clear, and let the Stilled stand on it.' },
  { id: 'drip', g: 'Hazards', n: 'Falling glaze', s: 'porcelain rain', t: 'Glaze runs off the Stair\'s cornices and falls in heavy drops that shatter on the steps.', tip: 'A pale circle means a drop is coming. It stuns any Stilled it lands on.' },
  { id: 'ear', g: 'Hazards', n: 'Listening ears', s: 'the walls hear', t: 'Older than the Cantors. They listen for anything loud, and they answer.', tip: 'They only wake when you strike nearby. Pull fights away from the walls.' }
];
for (const L of LORE) JOURNAL.push({ id: L.id, g: 'Lore', n: L.n, s: L.s, t: L.t, tip: L.tip });
for (const [k, n] of [['k', 'Keep My Lamp Lit'], ['l', 'Lamplight, Carry Me']]) JOURNAL.push({ id: 'song_' + k, g: 'Songs', n, get s() { const V = VERSES.filter(v => v[1] === k); return `${V.filter(v => (save.verses || []).includes(v[0])).length} of ${V.length} lines lived`; },
  get t() { return VERSES.filter(v => v[1] === k).map(v => (save.verses || []).includes(v[0]) ? `<i>${v[2]}</i>` : `<span style="opacity:.45">· · · &nbsp;(${v[3]})</span>`).join('<br>'); },
  tip: k === 'k' ? 'A line comes back each time it is lived inside Halcyon: +1 scrap each. The whole song, and the torch flares sooner on every run.' : 'A line comes back each time it is lived inside Halcyon: +1 scrap each. The whole song, and every run starts with +10 max health.' });
JOURNAL.push(...PAGES.map(P => ({ id: P.id, g: 'Letters', n: P.n, s: `from ${P.from} · ${DIST[P.d] ? DIST[P.d].name.toLowerCase() : 'the camp'}`, t: P.lines.join('<br>'), tip: 'Ode writes everything down, every time, and hides it for the next Ode. Two letters to a district.' })));
const JOPEN = ['ode', 'calder', 'w_rattle', 'ly_encore', 'vesper', 'm_double'];
function jUnlock(id) { if (JOPEN.includes(id) || save.journal.includes(id) || !JOURNAL.some(j => j.id === id)) return; save.journal.push(id); save.jNew.push(id); store(); }
let jSel = 'ode';
function renderJournal() {
  const open = j => JOPEN.includes(j.id) || save.journal.includes(j.id);
  let html = '', g = '';
  for (const j of JOURNAL) { if (j.g !== g) { g = j.g; html += `<h6>${g}</h6>`; } html += `<button data-j="${j.id}" class="${open(j) ? '' : 'lk'}${save.jNew.includes(j.id) ? ' new' : ''}${j.id === jSel ? ' on' : ''}">${open(j) ? j.n : '? ? ?'}</button>`; }
  $('jList').innerHTML = html;
  const pick = id => {
    jSel = id; const j = JOURNAL.find(x => x.id === id);
    $('jDet').innerHTML = open(j) ? `<h4>${j.n}</h4><em>${j.s}</em><p>${j.t}</p><p class="tip">${j.tip}</p>` : '<h4>? ? ?</h4><em>not yet met</em><p>Ode hasn\'t come across this yet. Keep going.</p>';
    const i = save.jNew.indexOf(id); if (i >= 0) { save.jNew.splice(i, 1); store(); const b = $('jList').querySelector(`[data-j="${id}"]`); if (b) b.classList.remove('new'); ledDots(); }
    $('jList').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.j === id));
  };
  $('jList').querySelectorAll('button').forEach(b => { b.onfocus = () => pick(b.dataset.j); b.onclick = () => pick(b.dataset.j); });
  pick(jSel);
}
const FORK = '<path d="M9 3v8a3 3 0 0 0 6 0V3"/><path d="M12 14v7"/>';
function renderGifts() {
  const inRun = run && pl && (state === 'play' || state === 'boon' || state === 'pause');
  const cnt = {}; if (inRun) for (const n of run.boons) cnt[n] = (cnt[n] || 0) + 1;
  const gifts = Object.entries(cnt).map(([n, c]) => { const b = BOONS.find(x => x.n === n); return `<div class="gi"><svg viewBox="0 0 24 24">${icon(n)}</svg><div><b>${n}${c > 1 ? ' ×' + c : ''}</b><small>${b ? `${b.d} From ${GIVERS[b.g][0]}.` : ''}</small></div></div>`; }).join('');
  const ups = UPG.map((u, i) => `<div class="gi up"><svg viewBox="0 0 24 24">${[ICON['Signal Wire'], ICON['Lamp Oil'], FORK][i] || GICON[u.who || 'pell']}</svg><div><b>${u.n} · ${save[u.k] || 0}/${u.max}</b><small>${u.d}. From ${GIVERS[u.who || 'pell'][0]}, kept for every run.</small></div></div>`).join('');
  const rel = inRun ? (run.relics || []).map(id => { const R = RELICS.find(x => x.id === id); return `<div class="gi"><svg viewBox="0 0 24 24"><path d="M6 20h12M8 20l1-5h6l1 5M10 15l-1-4h6l-1 4M12 11V6"/><circle cx="12" cy="4.5" r="1.5"/></svg><div><b>${R.n}</b><small>${R.d} A relic, from a cairn.</small></div></div>`; }).join('') : '';
  $('giftList').innerHTML = `<div class="sh" style="grid-column:1/-1">This run</div>` + rel + ((gifts || rel) ? gifts : `<div class="gempty" style="grid-column:1/-1">${inRun ? 'No gifts yet. Doors marked with a star lead to one.' : 'Gifts are found inside Halcyon, behind doors marked with a star. They last one run.'}</div>`)
    + `<div class="sh" style="grid-column:1/-1">From the camp</div>` + ups;
}
// the button legend along the bottom of every menu, in whatever you're holding
function legend() {
  const el = $('legend'), scr = curScreen(), on = scr && scr !== 'hub' && inputMode !== 'touch' && state !== 'load';
  if (!on) { el.classList.add('hidden'); el.dataset.k = ''; return; }
  const k = scr + inputMode + (cap ? cap.id : '') + (back || ''); if (el.dataset.k === k) return; el.dataset.k = k;
  const it = (g, t) => `<span>${g} ${t}</span>`, L = [];
  if (cap) L.push(it(cap.dev === 'pad' ? padG(9) : gl('back'), 'Cancel'));
  else {
    if (scr === 'map') L.push(it(gl('tabL') + gl('tabR'), 'Tabs'));
    L.push(it(gl('sel'), scr === 'boon' ? 'Choose' : scr === 'dead' || scr === 'win' ? 'Continue' : 'Select'));
    if (BACKS[scr]) L.push(it(gl('back'), scr === 'pause' ? 'Resume' : scr === 'map' ? 'Close' : 'Back'));
  }
  el.innerHTML = L.join(''); el.classList.remove('hidden');
}

/* ---------- player actions ---------- */
function autoAim() {
  const AA = [null, [2.8, 1.7], [3.6, 2.3]][O.aim]; if (!AA) return; let best = null, bd = AA[0];
  for (const e of ents) { if (e.st === 'intro' || e.dying || e.hidden) continue; const d = dist(pa, e.a); if (d < bd && Math.abs(wrapA(Math.atan2(e.a.x - pa.x, e.a.z - pa.z) - pl.face)) < AA[1]) { bd = d; best = e; } }
  if (best) pl.face = Math.atan2(best.a.x - pa.x, best.a.z - pa.z);
}
// a swing closes the gap: if something is in front and a little out of reach, Ode steps in to meet it
function stepIn() {
  let best = null, bd = 3.4;
  for (const e of ents) { if (e.st === 'intro' || e.dying || e.hidden) continue; const d = dist(pa, e.a); if (d < bd && Math.abs(wrapA(Math.atan2(e.a.x - pa.x, e.a.z - pa.z) - pl.face)) < .8) { bd = d; best = e; } }
  const gap = best ? Math.min(1.9, Math.max(0, bd - 1.05 - best.r * .5)) : .18, T = .11;
  pl.step = gap > .05 ? { vx: Math.sin(pl.face) * gap / T, vz: Math.cos(pl.face) * gap / T, t: T } : null;
}
// sparks thrown off the point of contact, travelling the way the blow did
function spray(x, y, z, dx, dz, n, col, sp = 5) {
  const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; n = Math.round(n * O.fx);
  for (let i = 0; i < n && parts.length < PMAX; i++) { const s = sp * rnd(.4, 1.1), side = rnd(-.55, .55);
    parts.push({ x, y, z, vx: (dx - dz * side) * s, vz: (dz + dx * side) * s, vy: rnd(-.5, 2.8), t: rnd(.14, .32), c: col }); }
}
// a bright cut drawn across the body where the blow passed through, gone in a blink
const markGeo = new THREE.PlaneGeometry(1, .07);
function slashMark(x, y, z, yaw, tilt, big, col) {
  const m = new THREE.Mesh(markGeo, basic(col, 1, true)); m.position.set(x, y, z); m.rotation.set(0, yaw + Math.PI / 2, tilt); m.renderOrder = 6; m.material.depthTest = false; scene.add(m);
  addFx(m, big ? .16 : .11, (o, u) => { o.scale.set((big ? 1.25 : .9) * (.6 + u * .6), 1 - u * .8, 1); o.material.opacity = .7 * (1 - u) * Math.min(1, O.fx); });
}
// Ode's weapons, found at the gear case in camp. Each one has its own combo; all of them strike out of a dash.
const WEAPONS = {
  rattle: { n: 'The Torch', s: 'a lampbearer\'s torch with a flame the hush can\'t put out', d: 'Four swings of teal fire: a cut or a jab, a backhand, a rising cut (or a full spin when they crowd you), and a slam that cracks the floor.', cost: 0 },
  mic: { n: 'The Wick Pike', s: 'an iron pike with a burning wick behind the blade', d: 'A long thrust, a lower lunging stab, a wide low sweep, and a full spin that hits everything around you.', cost: 60 },
  cym: { n: 'The Wire Hooks', s: 'two salt-iron hooks on lengths of signal wire', d: 'A cut from each hook, both crashed together, then one flung on its wire that cuts through everything and reels back.', cost: 90 },
  horns: { n: "Kesh's antlers", s: 'salt crystal, snapped off where they glow', d: 'A slash with each antler, both raked across together, then a gore. Double damage to Cantors, half again to Bellwardens.', cost: 0, gift: true },
  bass: { n: 'The Bellbreaker', s: 'a clapper torn out of a Bellyard bell, on a wagon axle', d: 'Slow and heavy. A wide sweep, the sweep back the other way, then a smash that sends a shockwave across the floor.', cost: 130 }
};
const weapon = () => WEAPONS[save.weapon] ? save.weapon : 'rattle';
/* ranks: Ode grows across runs. Every Stilled woken, every room cleared, every Cantor silenced is experience, kept forever */
const RANK_XP = [0, 40, 110, 210, 340, 500, 700, 950];
const RANKS = [null,
  { n: 'Ember Flurry', d: 'With the Torch: strike twice, wait a beat, then strike again for three quick cuts that end in a shove.' },
  { n: 'Thicker Coat', d: '+10 max health.' },
  { n: 'Lighthouse', d: 'Hold strike to gather light (you can still walk, slowly), then let go to cleave all the way round. Hold it until the flash for more damage. Tapping strike still chains as before.' },
  { n: 'Quick Flare', d: 'Your flare recharges 20% faster.' },
  { n: 'Afterglow', d: 'Every big finisher that lands leaves a ring of teal light rolling out across the floor.' },
  { n: 'Third Step', d: '+1 dash charge.' },
  { n: 'Lampbearer', d: '+10% damage. The last rank.' }];
const rank = () => { let r = 1; while (r < RANK_XP.length && (save.xp || 0) >= RANK_XP[r]) r++; return r; };
function rankPerk(r) { if (!pl) return; if (r === 3) { pl.maxhp += 10; pl.hp += 10; } if (r === 5) pl.flareMax *= .8; if (r === 7) { pl.dashMax++; pl.dashCh++; } if (r === 8) pl.dmg *= 1.1; }
function gainXp(n) {
  if (!n) return; const old = rank(); save.xp = (save.xp || 0) + n; const r = rank(); if (r === old) return;
  for (let q = old + 1; q <= r; q++) { if (state === 'play') rankPerk(q); const R = RANKS[q - 1]; HINTS['rk' + q] = [`Rank ${q} · ${R.n}`, () => R.d]; hint('rk' + q, true); }
  store(); stamp(`Rank ${r}`); S.pickup('page'); rum(120, .15, .3);
}
// reach, arc (half-angle), damage and knockback of every move
const MOVES = {
  slash: { R: 1.5, A: 1.15, dmg: 1, kb: 2.5 }, jab: { R: 1.8, A: .55, dmg: .85, kb: 2.5 }, upcut: { R: 1.6, A: 1.25, dmg: 1.2, kb: 3.5 }, twirl: { R: 1.95, A: 9, dmg: 1.15, kb: 4 },
  slam: { R: 1.8, A: 1.5, dmg: 1.8, kb: 7, big: true },
  thrust: { R: 2.75, A: .42, dmg: 1.05, kb: 3.5 }, spin: { R: 2.3, A: 9, dmg: 1.45, kb: 6, big: true },
  clap: { R: 1.35, A: 1.2, dmg: .62, kb: 1.2 }, fling: { R: 1.4, A: 1.2, dmg: .8, kb: 2 },
  lunge: { R: 2.5, A: .62, dmg: 1.7, kb: 6, big: true },
  rake: { R: 1.65, A: 1.3, dmg: .85, kb: 2 }, gore: { R: 2.6, A: .7, dmg: 1.95, kb: 7.5, big: true },
  comet: { R: 2.9, A: 9, dmg: 2.7, kb: 9, big: true },
  sweep: { R: 2.15, A: 1.7, dmg: 1.65, kb: 6.5, big: true }, backsweep: { R: 2.15, A: 1.7, dmg: 1.65, kb: 6.5, big: true },
  stab2: { R: 2.95, A: .4, dmg: 1.15, kb: 4 }, pikeSweep: { R: 2.6, A: 1.6, dmg: 1.05, kb: 4.5 }, cutR: { R: 1.45, A: 1.1, dmg: .72, kb: 1.5 }, cutL: { R: 1.45, A: 1.1, dmg: .72, kb: 1.5 }, smash: { R: 2.2, A: 9, dmg: 2.4, kb: 9, big: true },
  flurry: { R: 1.7, A: 1.1, dmg: .72, kb: 1.6 }, flurry3: { R: 1.95, A: 1.25, dmg: 1.35, kb: 6.5, big: true }, cleave: { R: 2.75, A: 9, dmg: 2.1, kb: 8, big: true }
};
function attack(aimed) {
  if (arrive) { skipArrive(); return; }
  if (pl.shade > 0) return;
  if (pl.cling) { if (pl.atkCd <= 0) { pl.atkCd = .2; shakeCling(); } return; }
  if (pl.atkCd <= 0) struggleGlaze(.4);
  if (pl.atkCd <= 0 && pa.dashT <= 0) { const w = wakeTarget(); if (w) { doWake(w); return; } }
  if (pl.atkCd > 0 || pa.dashT > 0) { pl.buf = .15; return; }
  if (pl.gath != null) return; // gathering light: the strike is let go, not pressed
  const gap = time - (pl.atkAt == null ? -9 : pl.atkAt); pl.atkAt = time;
  const [mx, mz, mm] = moveInput(); if (mm && !aimed) pl.face = Math.atan2(mx, mz); autoAim();
  pa.yaw = pl.face; pl.loud = 1.2; if (tut && tut.step === 1 && ++tut.hits >= 3) tutNext();
  stepIn();
  const go = name => pa.play(name, { onHit: () => { pa.burst = 1; strikeLands(); }, trail: true });
  if (pl.dsT > 0 && pl.comet > 0) { // straight out of a double dash: the Comet, a leaping slam that sets the floor alight
    pl.dsT = 0; pl.comet = 0; pl.move = 'comet'; pl.combo = 0; pl.comboT = 0; pl.atkT = .5; pl.atkCd = .6; pa.play('comet', { speed: 1.05, onHit: () => { pa.burst = 1.4; strikeLands(); }, trail: true }); S.swing(2); jUnlock('m_comet'); return;
  }
  if (pl.dsT > 0) { // straight out of a dash: a lunge
    pl.dsT = 0; pl.move = 'lunge'; pl.combo = 0; pl.comboT = 0; pl.atkT = .3; pl.atkCd = .4; go('lunge'); S.swing(2); jUnlock('lunge'); return;
  }
  if (weapon() === 'rattle' && rank() >= 2 && pl.clip === 'slash2' && pl.combo === 1 && pl.comboT > 0 && gap > .42) { // Ember Flurry: two, a beat, then three quick cuts
    pl.move = 'flurry'; pl.clip = 'flurry'; pl.combo = 0; pl.comboT = 0; pl.atkT = .5; pl.atkCd = .56; pl.twT = -1; pl.fl = 0;
    pa.play('flurry', { onHit: i => { pl.fl = i; pa.burst = 1 + i * .25; if (i < 2) stepIn(); strikeLands(); S.swing(i === 2 ? 2 : i % 2); }, trail: true }); jUnlock('m_flurry'); return;
  }
  const w = weapon(), n = w === 'bass' ? 3 : 4; pl.combo = pl.comboT > 0 ? (pl.combo + 1) % n : 0; pl.comboT = .8;
  const fin = pl.combo === n - 1;
  if (w === 'rattle') { // the Torch: the opener alternates between a cut and a jab, the third becomes a spin when Ode is crowded
    const c = pl.combo, crowd = ents.filter(e => !e.dying && !e.hidden && e.st !== 'intro' && dist(pa, e.a) < 2.3).length >= 2;
    if (c === 0) pl.opener = !pl.opener;
    const clip = c === 0 ? (pl.opener ? 'slash1' : 'jab') : c === 1 ? 'slash2' : c === 2 ? (crowd ? 'twirl' : 'upcut') : 'slam';
    if (c === 3) pl.finAlt = !pl.finAlt; const vis = clip === 'slash2' && !pl.opener ? 'backhand' : clip === 'slam' && pl.finAlt ? 'hammer' : clip; // same blow, a different body: after a jab the second cut comes up backhand; every other finisher is the one-handed leap
    pl.move = clip === 'slash1' || clip === 'slash2' ? 'slash' : clip; pl.clip = clip;
    const T = { slash1: [.24, .24], slash2: [.24, .24], jab: [.17, .19], upcut: [.28, .3], twirl: [.34, .36], slam: [.44, .52] }[clip];
    pl.atkT = T[0]; pl.atkCd = T[1]; pl.twT = clip === 'twirl' ? 0 : -1; go(vis); S.swing(clip === 'slam' ? 2 : clip === 'twirl' || clip === 'upcut' ? 2 : c % 2); }
  else { // every other weapon: a chain of named swings, each with its own timing
    const CH = { mic: ['thrust', 'stab2', 'pikeSweep', 'spin'], cym: ['cutR', 'cutL', 'clap', 'fling'], bass: ['sweep', 'backsweep', 'smash'], horns: ['cutR', 'cutL', 'rake', 'gore'] }[w] || ['clap', 'clap', 'clap', 'fling'];
    const clip = CH[pl.combo % CH.length], T = { thrust: [.26, .3], stab2: [.3, .34], pikeSweep: [.34, .4], spin: [.5, .62], cutR: [.15, .18], cutL: [.15, .18], clap: [.16, .2], fling: [.3, .42], sweep: [.42, .55], backsweep: [.4, .52], smash: [.62, .85], rake: [.18, .22], gore: [.34, .46] }[clip];
    pl.move = clip; pl.clip = clip; pl.atkT = T[0]; pl.atkCd = T[1]; pl.twT = -1; pl.comboT = Math.max(.8, T[1] + .6); // a heavy weapon gets as long to follow up as it takes to recover
    pa.play(clip, { speed: clip === 'smash' ? .95 : clip === 'sweep' || clip === 'backsweep' ? 1.05 : 1, onHit: () => { pa.burst = 1; strikeLands(); }, trail: true });
    S.swing(fin ? 2 : w === 'bass' ? 2 : clip === 'cutL' || clip === 'stab2' ? 1 : 0); }
}
// flair: the things Ode does with his hands when nobody is making him. None of it changes a number, and a strike or a dash cuts any of it short
function flairFrame(dt) {
  if (state !== 'play') return;
  const live = ents.some(e => !e.dying && !e.hidden), free = !pa.busy() && pa.dashT <= 0 && pl.gath == null && !pl.cling && !(pl.shade > 0) && !pl.pull;
  // a string of two or more blows that has run out: the weapon is wheeled back to guard (the Bellbreaker goes up on the shoulder)
  if (pl.comboT > 0 && pl.comboT - dt <= 0 && pl.combo >= 1 && free) pa.play(weapon() === 'bass' ? 'shoulderUp' : 'settle', {});
  // the room has gone quiet: the torch held up for the tower to see, or, with little left of him, two breaths bent over
  if (pl.flairT > 0) { pl.flairT -= dt; if (live || pl.flairT <= 0) pl.flairT = 0; else if (pl.flairT < 1.4 && free) { pl.flairT = 0; pa.play(pl.hp < pl.maxhp * .35 ? 'winded' : 'proud', {}); } } // waits out a stagger, gives up after a moment
  // the first sight of a room that is waiting for him
  if (pl.readyT > 0 && live && free && ents.some(e => !e.dying && !e.hidden && e.st !== 'intro')) { pl.readyT = 0; pa.play('ready', {}); }
  if ((live || (waves && waveI < waves.length)) && pa.idleT > 0) pa.idleT = 0; // no fidgeting while anything in the room still wants him
  pa.mood = !live && pl.hp < pl.maxhp * .3 ? 'winded' : null; // standing idle while badly hurt, he catches his breath instead of fidgeting
}
// held strike: mouse, the strike keys or the controller's strike buttons
let bAheld = false;
const strikeHeld = () => bAheld || mouse.down || O.binds.kb.strike.some(k => keys[k]) || (pad.on && O.binds.pad.strike.some(b => pad.down(b)));
// the Lighthouse (rank 4): keep strike held after a swing and Ode gathers light; let go and it all goes out in a cleave
function lighthouse(dt) {
  const held = strikeHeld();
  if (O.hold && held && pl.gath == null && state === 'play' && !talk) { if (pl.atkCd <= 0 && pa.dashT <= 0) attack(); }
  else if (pl.gath == null) {
    if (held && pl.atkCd <= 0 && pa.dashT <= 0 && !(pl.shade > 0) && !pl.cling && !wakeTarget()) { pl.hold = (pl.hold || 0) + dt; if (pl.hold > .26) { pl.gath = 0; pl.gFull = false; pa.play('gather', {}); S.ui('move'); } }
    else if (!held) pl.hold = 0;
    return;
  }
  if (pa.dashT > 0 || pl.shade > 0 || pl.cling || state !== 'play') { pl.gath = null; pl.hold = 0; return; }
  pl.gath += dt; pa.burst = Math.max(pa.burst || 0, .35 + .65 * Math.min(1, pl.gath / .75)); if (mouse.down) mouseAim(); else if (pl.aimPad != null) pl.face = pl.aimPad;
  if (Math.random() < dt * 30) burst(pa.x + rnd(-.5, .5), .2 + Math.random() * 1.4, pa.z + rnd(-.5, .5), 1, C_YEL, .6, 1.2, .5);
  if (!pl.gFull && pl.gath >= .75) { pl.gFull = true; pa.burst = 1.4; burst(pa.x, 1.2, pa.z, 14, C_YEL, 3, 2, .35); S.ui('ok'); rum(60, .1, .2); }
  if (held && pl.gath < 2.4) return;
  // let go (or held too long: it goes on its own)
  const ok = pl.gath >= .4; pl.cleaveFull = pl.gFull; pl.gath = null; pl.hold = 0;
  if (!ok) { for (const sl of pa.slots) if (!sl.react) sl.out = .12; return; }
  pl.move = 'cleave'; pl.clip = 'cleave'; pl.combo = 0; pl.comboT = 0; pl.atkT = .42; pl.atkCd = .5; pl.twT = -1; pl.atkAt = time; pl.loud = 1.6;
  autoAim(); pa.yaw = pl.face; stepIn(); pa.play('cleave', { onHit: () => { pa.burst = 1.6; strikeLands(); }, trail: true }); S.swing(2); jUnlock('m_light');
}
// the bells Vell tears off his yoke land on the deck and stay there: in the way, and they ring when struck, rocking the Stilled near them
let DB_G = null, DB_M = null;
function deckBell(wp) {
  if (!room) return; if (!DB_G) { DB_G = attrs(new THREE.LatheGeometry([[0, .46], [.09, .46], [.13, .4], [.15, .26], [.2, .12], [.29, .02], [.31, 0], [.3, -.03]].map(([x, y]) => new THREE.Vector2(x, y)), 18), 11); DB_M = surfMat(envU(), [.6, .43, .2]); }
  const x = clamp(wp.x + rnd(-.9, .9), -HN + 1, HN - 1), z = clamp(wp.z + rnd(-.9, .9), -HN + 1, HN - 1), g = new THREE.Group(), m = new THREE.Mesh(DB_G, DB_M);
  m.rotation.z = 1.45; m.position.y = .3; g.add(m); g.position.set(x, 1.6, z); g.rotation.y = rnd(0, 6.28); room.g.add(g);
  const pil = { x, z, r: .38 }; room.pillars.push(pil); room.deckBells = room.deckBells || []; room.deckBells.push({ x, z, g, m, pil, vy: 0, cd: 0, sw: 0 });
}
function deckFrame(dt) {
  if (!room || !room.deckBells) return;
  for (const b of room.deckBells) {
    if (b.g.position.y > 0) { b.vy -= 18 * dt; b.g.position.y = Math.max(0, b.g.position.y + b.vy * dt); if (b.g.position.y === 0) { S.toll(.5); addShake(.08); burst(b.x, .1, b.z, 10, C_DUST, 2, 1, .4); } }
    b.cd -= dt; b.sw *= Math.exp(-dt * 3); b.m.rotation.x = Math.sin(time * 18) * .25 * b.sw;
  }
}
function ringDeck(b) {
  if (b.cd > 0) return; b.cd = .45; b.sw = 1; S.toll(.9); addRing(b.x, b.z, .2, 9, 2.8, 0, true); rum(80, .2, .2);
  for (const e of ents) { if (e.dying || e.hidden || e.cant || e.st === 'intro') continue; const d = Math.hypot(e.a.x - b.x, e.a.z - b.z); if (d < 2.8) { const an = Math.atan2(e.a.x - b.x, e.a.z - b.z); hurtEnemy(e, pl.dmg * .5, Math.sin(an) * 4, Math.cos(an) * 4); e.stun = Math.max(e.stun, .8); } }
}
// a pot, crate or grave lamp broken: chips and dust, a few glints, sometimes a balm
function smash(b) {
  b.gone = true; if (b.o.parent) b.o.parent.remove(b.o); const i = room.pillars.indexOf(b.pil); if (i >= 0) room.pillars.splice(i, 1);
  shards(b.x, .4, b.z, 6, 2.5); burst(b.x, .3, b.z, 10, C_DUST, 2.5, 1, .4); S.crack(); rum(60, .15, .15); hitstop = Math.max(hitstop, .02);
  if (Math.random() < .55) dropOrbs(b.x, b.z, 1 + (Math.random() * 3 | 0));
  if (Math.random() < (pl.hp < pl.maxhp * .5 ? .16 : .06)) balmAt(b.x, b.z);
}
function balmAt(bx, bz) { spawnPick('balm', bx, bz, { col: '#ff9a7a', small: true, on: () => { const h = 10; pl.hp = Math.min(pl.maxhp, pl.hp + h); S.pickup('balm'); texts.push({ x: pa.x, y: 2.3, z: pa.z, t: .9, s: '+' + h, c: '#ff9a7a', big: false }); } }); }
function strikeLands() {
  const M = (pl.move === 'flurry' && pl.fl === 2 ? MOVES.flurry3 : MOVES[pl.move]) || MOVES.slash, big = !!M.big, fx = Math.sin(pa.yaw), fz = Math.cos(pa.yaw), mv = pl.move;
  let hit = 0; pl.critNow = pl.nextCrit > 0;
  for (const e of ents) {
    if (e.st === 'intro' || e.dying || e.hidden) continue; const d = dist(pa, e.a); if (d > M.R + e.r) continue;
    const an = Math.atan2(e.a.x - pa.x, e.a.z - pa.z); if (d > .5 && Math.abs(wrapA(an - pa.yaw)) > M.A) continue;
    const rad = mv === 'spin' || mv === 'cleave', kx = rad ? Math.sin(an) : fx, kz = rad ? Math.cos(an) : fz;
    const anti = weapon() === 'horns' ? (e.cant ? 2 : e.t === 'b' ? 1.5 : 1) : 1, lm = mv === 'lunge' ? pl.lungeM : 1;
    const ckx = mv === 'comet' ? Math.sin(an) : kx, ckz = mv === 'comet' ? Math.cos(an) : kz;
    hurtEnemy(e, pl.dmg * M.dmg * wMul() * anti * lm * (pl.clap && (e.t === 'b' || e.cant) ? 1.3 : 1) * (pl.slip > 0 ? 3 : 1) * (mv === 'cleave' && pl.cleaveFull ? 1.45 : 1), ckx * M.kb, ckz * M.kb, big || pl.slip > 0); hit++;
    if (pl.kindle) { e.burn = 3; e.burnD = Math.max(e.burnD || 0, pl.kindle); }
    if (big && pl.chill) e.chill = 2;
    if (pl.arc && (e.stun > 0 || e.held > 0)) { let o = e; for (let q = 0; q < 2; q++) { const n2 = nearestFoe(o.a.x, o.a.z, o, 4.5); if (!n2 || n2 === e) break; zapFx(o.a.x, 1.1, o.a.z, n2.a.x, 1.1, n2.a.z); hurtEnemy(n2, pl.arc, 0, 0, false, true); o = n2; } }
  }
  if (room && room.breaks) for (const b of room.breaks) { if (b.gone) continue; const d = Math.hypot(b.x - pa.x, b.z - pa.z); if (d > M.R + b.r) continue; if (d > .5 && Math.abs(wrapA(Math.atan2(b.x - pa.x, b.z - pa.z) - pa.yaw)) > M.A) continue; smash(b); }
  if (happen && happen.st !== 9 && (happen.k === 'kilndoor' || happen.k === 'namestone')) { const H = happen, tx = H.k === 'kilndoor' ? H.dx : H.x, tz = H.k === 'kilndoor' ? H.dz : H.z + .1, d = Math.hypot(tx - pa.x, tz - pa.z);
    if (d < M.R + .5 && (d < .8 || Math.abs(wrapA(Math.atan2(tx - pa.x, tz - pa.z) - pa.yaw)) < M.A + .2)) strikeSetPiece(H); }
  if (trouble && trouble.k === 'hands') for (const h of trouble.H) { if (h.gone || h.st === 0) continue; const L = h.reach * h.ext * .75, tx = h.wx + h.dx * L, tz = h.wz + h.dz * L, d = Math.hypot(tx - pa.x, tz - pa.z); if (d < M.R + .55 && (d < .8 || Math.abs(wrapA(Math.atan2(tx - pa.x, tz - pa.z) - pa.yaw)) < M.A + .25)) breakHand(trouble, h); }
  if (happen && happen.k === 'signal' && happen.st === 0) { const H = happen, d = Math.hypot(H.x - pa.x, H.z - pa.z); if (d < M.R + .6 && (d < .8 || Math.abs(wrapA(Math.atan2(H.x - pa.x, H.z - pa.z) - pa.yaw)) < M.A + .25)) lightSignal(H); }
  if (trouble && trouble.k === 'vigil') for (const m of trouble.M) { if (!m.lit) continue; const d = Math.hypot(m.cx - pa.x, m.cz - pa.z); if (d < M.R + .6 && (d < .7 || Math.abs(wrapA(Math.atan2(m.cx - pa.x, m.cz - pa.z) - pa.yaw)) < M.A + .2)) snuffCandle(m); }
  if (room && room.deckBells) for (const b of room.deckBells) { const d = Math.hypot(b.x - pa.x, b.z - pa.z); if (d < M.R + b.pil.r && (d < .5 || Math.abs(wrapA(Math.atan2(b.x - pa.x, b.z - pa.z) - pa.yaw)) < M.A)) ringDeck(b); }
  pl.critNow = false; if (hit) pl.nextCrit = 0;
  if (hit && (big || mv === 'lunge')) pa.afterimage(mv === 'comet' ? .7 : .45);
  deflect(M.R, M.A);
  { const fxx = pa.x + fx * (mv === 'comet' ? 0 : 1.2), fzz = pa.z + fz * (mv === 'comet' ? 0 : 1.2);
    if (mv === 'comet') { punch(pa.x, pa.z, .4); firePatch(pa.x, pa.z, 2.2 * (1 + .3 * pl.brand), 3, 8); addRing(pa.x, pa.z, .2, 11, 3, 0, true); crackFx(pa.x, pa.z, 1.6); impactT = .08; addShake(.22); }
    else if (weapon() === 'rattle' && mv === 'slam') firePatch(fxx, fzz, 1.1 * (1 + .3 * pl.brand), 2.2, 5);
    else if (pl.brand && (big || mv === 'lunge')) firePatch(fxx, fzz, 1 + .35 * pl.brand, 2.4, 6); }
  if (pl.slip > 0) endSlip(true);
  if (pl.encore > 0) for (let i = 0; i < 2; i++) encQ.push({ t: i ? .34 : .16, i, mv, yaw: pa.yaw });
  const reach = Math.min(M.R, 2) * .7;
  burst(pa.x + fx * reach, 1.1, pa.z + fz * reach, big ? 18 : 8, C_YEL, 3, 2, .35);
  if (mv === 'slash') arcFx(pa.x, pa.z, pa.yaw, pl.clip === 'slash2' ? 1 : 0);
  else if (mv === 'slam') arcFx(pa.x, pa.z, pa.yaw, 2);
  else if (mv === 'upcut') arcFx(pa.x, pa.z, pa.yaw, 0, 1.15);
  else if (mv === 'twirl') spinFx(pa.x, pa.z);
  else if (mv === 'flurry') arcFx(pa.x, pa.z, pa.yaw, pl.fl === 2 ? 2 : pl.fl, pl.fl === 1 ? -.6 : null);
  else if (mv === 'cleave') { spinFx(pa.x, pa.z); addRing(pa.x, pa.z, .3, 12, pl.cleaveFull ? 3.6 : 2.8, 0, true); burst(pa.x, 1, pa.z, pl.cleaveFull ? 30 : 16, C_YEL, 5, 2, .4); S.slam(); }
  else if (mv === 'jab') jabFx(pa.x, pa.z, pa.yaw, 1.8, false);
  else if (mv === 'rake') arcFx(pa.x, pa.z, pa.yaw, 0, 0);
  else if (mv === 'cutR' || mv === 'cutL') arcFx(pa.x, pa.z, pa.yaw, mv === 'cutL' ? 1 : 0, mv === 'cutL' ? -.7 : .7);
  else if (mv === 'stab2') jabFx(pa.x, pa.z, pa.yaw, M.R, false);
  else if (mv === 'pikeSweep') arcFx(pa.x, pa.z, pa.yaw, 2);
  else if (mv === 'backsweep') arcFx(pa.x, pa.z, pa.yaw, 2, null, true);
  else if (mv === 'thrust' || mv === 'lunge' || mv === 'gore') jabFx(pa.x, pa.z, pa.yaw, M.R, mv !== 'thrust');
  else if (mv === 'spin') spinFx(pa.x, pa.z);
  else if (mv === 'sweep') arcFx(pa.x, pa.z, pa.yaw, 2);
  else if (mv === 'smash') shockwave(pa.x + fx * 1.1, pa.z + fz * 1.1);
  else if (mv === 'clap') { starFx(pa.x + fx * .7, 1.2, pa.z + fz * .7, false, 0xffd48a); S.crash(.5); }
  else if (mv === 'fling') { throwDisc(); S.crash(1); }
  if (hit) {
    hitstop = big ? .09 : mv === 'clap' ? .03 : .045; addShake(big ? .18 : .07);
    if (big) { if (mv === 'comet') impactT = .06; abT = Math.max(abT, .012); /* the inverted impact frame is kept for the rare huge moments */ burst(pa.x + fx * 1.2, .05, pa.z + fz * 1.2, 22, C_DUST, 4, 1.2, .5); if (mv === 'slam' || mv === 'lunge' || mv === 'sweep') { addRing(pa.x + fx * 1.2, pa.z + fz * 1.2, .2, 9, 1.6, 0, true); crackFx(pa.x + fx * 1.2, pa.z + fz * 1.2, 1.1); } }
    if (big && rank() >= 6 && mv !== 'comet') addRing(pa.x + (mv === 'cleave' ? 0 : fx * 1.1), pa.z + (mv === 'cleave' ? 0 : fz * 1.1), .25, 7, 3.4, 0, true, null, pl.dmg * .5); // Afterglow
    chain(hit);
    if (pl.relic.mallet && ++pl.relic.mallet > 4) { pl.relic.mallet = 1; malletRing(pa.x + fx * .9, pa.z + fz * .9); }
  } else if (mv === 'slam') crackFx(pa.x + fx * 1.2, pa.z + fz * 1.2, .8);
}
const wMul = () => (1 + .12 * ((save.wlv || {})[weapon()] || 0)) * (save.whet && weapon() === 'horns' ? 1.25 : 1) * (pl && pl.lampOn ? 1.3 : 1);
// the Bass's smash: the floor cracks and a ring of force rolls out, hitting whoever the blow itself missed
function shockwave(x, z) {
  crackFx(x, z, 1.6); addRing(x, z, .3, 11, 3.8, 0, true); addShake(.25); rum(200, .6, .6); S.slam(); burst(x, .1, z, 30, C_DUST, 5, 1.5, .6);
  for (const e of ents) { if (e.dying || e.hidden || e.st === 'intro') continue; const d = Math.hypot(e.a.x - x, e.a.z - z); if (d < 3.8 && d > 2.2 * .9) { const an = Math.atan2(e.a.x - x, e.a.z - z); hurtEnemy(e, pl.dmg * .9 * wMul(), Math.sin(an) * 5, Math.cos(an) * 5); e.stun = Math.max(e.stun, e.cant ? 0 : .6); } }
}
// the Mic Stand's jab: a narrow streak of light along the line it reached
const jabGeo = new THREE.PlaneGeometry(.34, 1); jabGeo.translate(0, .5, 0);
function jabFx(x, z, yaw, len, big) {
  const g = new THREE.Group(), m = new THREE.Mesh(jabGeo, basic(big ? 0xe6e0c8 : 0x3fd6c8, .85, true)); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; g.add(m);
  g.position.set(x, big ? .5 : 1.05, z); g.rotation.y = yaw; addFx(g, big ? .2 : .14, (o, u) => { m.scale.set(1 - u * .6, len * (.6 + u * .5), 1); m.material.opacity = .85 * (1 - u) * (1 - u) * Math.min(1, O.fx); });
}
// the spin: a whole ring of light at stand's length
const spinGeo = new THREE.RingGeometry(.9, 2.2, 72, 2);
function spinFx(x, z) {
  // a smear that chases round with the swing: bright at the leading edge and the rim, thinning out behind
  const mat = new THREE.ShaderMaterial({ uniforms: { uU: { value: 0 }, uA: { value: 1 }, uCol: { value: new THREE.Color(.45, 1, .92) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uU, uA; uniform vec3 uCol; varying vec2 vP;
      void main(){ float a = atan(vP.y, vP.x) / 6.2832 + .5, lead = fract(uU - a), r = length(vP), rr = smoothstep(.9, 2.2, r);
        float k = exp(-lead * 4.) * smoothstep(.0, .02, lead) * (.15 + rr * rr * .85) * (1. - smoothstep(2.05, 2.2, r)) * uA;
        gl_FragColor = vec4(uCol * k * .8 + vec3(k * k * .2), 1.); }` });
  const m = new THREE.Mesh(spinGeo, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, .7, z); m.renderOrder = 3;
  addFx(m, .3, (o, u) => { mat.uniforms.uU.value = u * 1.15; mat.uniforms.uA.value = (1 - u * u) * O.fx; });
}
// the Cymbals' finisher: a disc that goes out, cuts everything, and comes back to Ode's hand
let discs = [], brassM = null;
const flyGeo = new THREE.CylinderGeometry(.24, .24, .02, 22);
function cymHand(v) { if (pa.mesh.props) pa.mesh.props.cym[0].visible = v && weapon() === 'cym'; }
function throwDisc() {
  if (!brassM) brassM = surfMat(envU(), [.75, .58, .24]);
  const fx = Math.sin(pa.yaw), fz = Math.cos(pa.yaw), m = new THREE.Mesh(attrs(flyGeo, 5), brassM); m.position.set(pa.x + fx * .6, 1, pa.z + fz * .6); m.rotation.z = .25; scene.add(m);
  discs.push({ x: m.position.x, z: m.position.z, vx: fx * 15, vz: fz * 15, t: 0, back: false, m, hit: new Set() }); cymHand(false);
}
function discFrame(dt) {
  if (!discs.length) return;
  for (const d of discs) {
    d.t += dt; d.m.rotation.y += dt * 28;
    if (!d.back) { d.x += d.vx * dt; d.z += d.vz * dt; if (d.t > .42 || Math.abs(d.x) > HN - .3 || Math.abs(d.z) > HN - .3 || !clearAt({ pillars: room.pillars, boxes: room.boxes, pools: [], plan: room.plan }, d.x, d.z, 0)) { d.back = true; d.hit.clear(); S.crash(.3); } }
    else { const dx = pa.x - d.x, dz = pa.z - d.z, l = Math.hypot(dx, dz) || 1, sp = 17 + d.t * 6; d.x += dx / l * sp * dt; d.z += dz / l * sp * dt; if (l < .55 || d.t > 2.5) d.done = true; }
    d.m.position.set(d.x, 1, d.z);
    for (const e of ents) if (!e.dying && !e.hidden && e.st !== 'intro' && !d.hit.has(e) && Math.hypot(e.a.x - d.x, e.a.z - d.z) < e.r + .35) {
      d.hit.add(e); const an = Math.atan2(e.a.x - d.x, e.a.z - d.z); hurtEnemy(e, pl.dmg * 1.1, Math.sin(an) * 2, Math.cos(an) * 2); hitstop = Math.max(hitstop, .025);
    }
    if (Math.random() < .5) burst(d.x, 1, d.z, 1, [.9, .7, .3], .5, .5, .2);
  }
  discs = discs.filter(d => { if (d.done) { scene.remove(d.m); S.crash(.25); cymHand(true); return false; } return true; });
}
/* ---------- layer abilities: each one works a layer of Ode's own body ---------- */
let encQ = [], shadeM = null;
function layerAct() {
  if (state !== 'play' || paused || talk || pl.lyCd > 0 || pl.shade > 0) return;
  const k = curLayer(), L = LAYERS[k]; pl.lyCd = pl.lyMax = L.cd; jUnlock('ly_' + k); rum(160, .3, .6);
  if (k === 'encore') { pl.encore = 8; S.layer('echo'); burst(pa.x, 1, pa.z, 30, C_TEAL, 3, 2, .6); stamp('Two Echoes'); }
  else if (k === 'slip') { pl.slip = 3; pl.inv = Math.max(pl.inv, 3); pa.layers.identity = false; S.layer('slip'); burst(pa.x, 1.1, pa.z, 26, [.36, .17, .08], 2, 2, .7); }
  else if (k === 'shade') { pl.shade = 2; pl.inv = Math.max(pl.inv, 2.15); S.layer('shade'); burst(pa.x, .05, pa.z, 24, [.05, .05, .08], 2.5, .6, .6); }
  else if (k === 'glaze') {
    pl.hp = Math.max(1, pl.hp - 6); pl.glazeT = 1.2; texts.push({ x: pa.x, y: 2.3, z: pa.z, t: .9, s: '-6', c: '#e6e0c8', big: false }); S.layer('glaze'); addShake(.16); shards(pa.x, 1.1, pa.z, 6, 2);
    addRing(pa.x, pa.z, .2, 12, 4.5, 0, true);
    for (const e of ents) { if (e.dying || e.hidden || e.st === 'intro') continue; if (dist(pa, e.a) < 4.5) { const h = e.cant ? 1.1 : 3; e.held = h; e.stun = Math.max(e.stun, h); if (e.cant && e.st === 'ring') { e.st = 'idle'; e.cd = 1.4; } burst(e.a.x, 1.2, e.a.z, 12, C_INK, 2, 2, .5); } }
  }
}
function endSlip(struck) { pl.slip = 0; pa.layers.identity = true; pl.inv = struck ? Math.min(pl.inv, .2) : Math.min(pl.inv, .3); burst(pa.x, 1.1, pa.z, 18, [.36, .17, .08], 2, 2, .5); if (struck) S.crack(); }
function layerFrame(dt) {
  pl.lyCd -= dt; pl.glazeT -= dt;
  pa.layers.echo = !(pl.shade > 0);
  if (pl.encore > 0) { pl.encore -= dt; pa.echoAmt = Math.max(pa.echoAmt || 0, 1.25); pa.spread = Math.min(1.1, (pa.spread || 0) + dt * 5); }
  else if (pa.spread) pa.spread = Math.max(0, pa.spread - dt * 3);
  // the echoes strike where they stand, a beat behind Ode, as their own poses replay the swing
  for (const q of encQ) {
    q.t -= dt; if (q.t > 0) continue; q.done = true; const eg = pa.echo[q.i] && pa.echo[q.i].g; if (!eg) continue;
    const M = MOVES[q.mv] || MOVES.slash, x = eg.position.x, z = eg.position.z, fx = Math.sin(q.yaw), fz = Math.cos(q.yaw); let hit = 0;
    for (const e of ents) {
      if (e.st === 'intro' || e.dying || e.hidden) continue; const d = Math.hypot(e.a.x - x, e.a.z - z); if (d > M.R + e.r) continue;
      if (d > .5 && Math.abs(wrapA(Math.atan2(e.a.x - x, e.a.z - z) - q.yaw)) > M.A) continue; hurtEnemy(e, pl.dmg * M.dmg * wMul() * .55, fx * M.kb * .5, fz * M.kb * .5, false, true); hit++;
    }
    const g = new THREE.Group(), m = new THREE.Mesh(arcGeo[M.big ? 1 : 0], basic(q.i ? 0xffb347 : 0x3fd6c8, .6, true)); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; g.add(m); g.position.set(x, .9, z); g.rotation.y = q.yaw;
    addFx(g, .16, (o, u) => { m.material.opacity = .6 * (1 - u); o.scale.setScalar(1 + u * .3); }); if (hit) { S.hit(false, false); chain(hit); }
  }
  encQ = encQ.filter(q => !q.done);
  if (pl.slip > 0) { pl.slip -= dt; if (pl.slip <= 0) endSlip(false); }
  if (!shadeM) { shadeM = new THREE.Mesh(discGeo, basic(0x05040a, .62)); shadeM.rotation.x = -Math.PI / 2; shadeM.renderOrder = 1; shadeM.visible = false; scene.add(shadeM); }
  shadeM.visible = pl.shade > 0; if (shadeM.visible) { shadeM.position.set(pa.x, .03, pa.z); shadeM.scale.setScalar(.55 + Math.sin(time * 9) * .05); }
  if (pl.shade > 0) {
    pl.shade -= dt; pa.sink = Math.min(1.9, (pa.sink || 0) + dt * 9); if (Math.random() < dt * 20) burst(pa.x + rnd(-.3, .3), .03, pa.z + rnd(-.3, .3), 1, [.05, .05, .08], .4, .3, .5);
    if (pl.shade <= 0) { // rise
      pa.sink = 0; S.slam(); addShake(.22); addRing(pa.x, pa.z, .2, 12, 2.8, 0, true); crackFx(pa.x, pa.z, 1.2); burst(pa.x, .2, pa.z, 40, [.05, .05, .08], 4, 3, .7); pa.burst = 1.2; pa.play('flare', { react: true, snap: true }); if (full) pa.afterimage(.5);
      for (const e of ents) { if (e.dying || e.hidden || e.st === 'intro') continue; const d = dist(pa, e.a); if (d < 2.8) { const an = Math.atan2(e.a.x - pa.x, e.a.z - pa.z); hurtEnemy(e, pl.dmg * 2 * wMul(), Math.sin(an) * 7, Math.cos(an) * 7, true); e.stun = Math.max(e.stun, e.cant ? .3 : .8); } }
    }
  }
}
function clearDiscs() { discs.forEach(d => scene.remove(d.m)); discs = []; if (pa) cymHand(true); }
function dash() {
  if (pl.cling) { if (pl.atkCd <= 0) { pl.atkCd = .2; shakeCling(); } return; }
  if (pl.dashCh <= 0 || pa.dashT > 0) return; struggleGlaze(.5); pl.dashCh--; pl.dashC = (pl.dashC || 0) + 1; if (pl.pull) endPull(true);
  if (time - pl.lastDash < .75) { pl.comet = .5; jUnlock('m_double'); } pl.lastDash = time;
  const [mx, mz, mm] = moveInput(); if (mm) pl.face = Math.atan2(mx, mz); pa.yaw = pl.face; pa.dash(); pl.dsT = .42; pl.inv = Math.max(pl.inv, .28); if (tut && tut.step === 2) tutNext();
  burst(pa.x, .1, pa.z, 10, C_DUST, 2, 1, .5); S.dash(); rum(60, 0, .35);
}
function flare(full) {
  if (pl.mute > 0) { muted(); return; }
  if (pl.flareCd > 0) return; pl.flareCd = pl.flareMax * (full ? 1.3 : 1); pl.flareC = (pl.flareC || 0) + 1; pl.loud = 2; lore('lo_noise'); if (tut && tut.step === 3) tutNext();
  const R = (full ? 5.5 : 3.6) * pl.flareR; if (run) run.holdOff = Math.min(.5, (run.holdOff || 0) + (full ? .2 : .1)); if (pl.pull) endPull(true); if (pl.cling) throwOff();
  addRing(pa.x, pa.z, .2, 14, R, 0, true); S.flare(); rum(260, .45, .9); addShake(full ? .3 : .14); burst(pa.x, 1, pa.z, full ? 120 : 60, C_YEL, full ? 10 : 7, 4, .7); pa.play('cast', { react: true, speed: full ? 1.6 : 2.2 });
  if (full) { addRing(pa.x, pa.z, .2, 9, R * .7, 0, true); crackFx(pa.x, pa.z, 1.6); impactT = .08; hitstop = .1; stamp('Blaze'); S.slam(); jUnlock('m_full'); }
  for (const e of ents) if (e.t === 'w' && !e.dying && dist(pa, e.a) < R + 2.5) { e.hidden = false; e.st = 'low'; e.stT = 1.6; e.a.y = Math.min(e.a.y, 2); } // a Flare knocks a kite out of the air
  for (const e of ents) {
    if (e.st === 'intro' || e.dying || e.hidden) continue;
    if (dist(pa, e.a) < R) { const an = Math.atan2(e.a.x - pa.x, e.a.z - pa.z), kb = full ? 9 : 6; hurtEnemy(e, pl.dmg * (full ? 2.6 : 1.5), Math.sin(an) * kb, Math.cos(an) * kb, full); e.stun = e.cant ? (full ? 1.4 : .9) : (full ? 3.4 : 2.4); if (!e.cant) e.st = 'chase'; else if (e.st === 'ring') { e.st = 'idle'; e.cd = 1.4; showBanner('', 'The song breaks.'); } e.a.seize = 0; }
  }
  shots = shots.filter(s => { if (Math.hypot(s.x - pa.x, s.z - pa.z) < R) { scene.remove(s.m); scene.remove(s.h); return false; } return true; });
}
// holding Flare lifts the flame: let go after half a second for a Blaze
let chargeM = null;
function noiseDown(src) { if (state !== 'play' || paused || talk || pl.flareCd > 0 || pl.nch != null || pl.shade > 0) return; pl.nch = 0; pl.nchSrc = src; }
function noiseUp() { if (!pl || pl.nch == null) return; const c = pl.nch; pl.nch = null; flare(c >= .5); }
function chargeFrame(dt) {
  if (!chargeM) { chargeM = new THREE.Mesh(ringGeo, basic(0x3fd6c8, .8, true)); chargeM.rotation.x = -Math.PI / 2; chargeM.renderOrder = 2; chargeM.visible = false; scene.add(chargeM); }
  const on = state === 'play' && pl && pl.nch != null; chargeM.visible = on; if (!on) return;
  pl.nch += dt; const u = Math.min(1, pl.nch / .5); chargeM.position.set(pa.x, .05, pa.z); chargeM.scale.setScalar(.6 + u * 4.9 + (u >= 1 ? Math.sin(time * 30) * .08 : 0));
  chargeM.material.color.setHex(u >= 1 ? 0xffe7a0 : 0x3fd6c8); chargeM.material.opacity = .35 + u * .5; pa.burst = Math.max(pa.burst, u * .6);
  if (u >= 1 && !pl.nchFull) { pl.nchFull = true; S.blip(2); rum(60, .2, .4); } if (u < 1) pl.nchFull = false;
  if (pl.nch > 1.6) noiseUp();
}
// Flicker: dash through a blow at the last instant and time slips; the next strike is sure to crack
let obSlow = 0;
function offBeat() {
  pl.obCd = 1.2; pl.nextCrit = 1; obSlow = .6; stamp('Flicker'); S.layer('slip'); starFx(pa.x, 1.2, pa.z, true, 0x9ffcf2); addRing(pa.x, pa.z, .2, 10, 2, 0, true); rum(120, .4, .2); jUnlock('m_offbeat'); hint('offbeat');
}
// Short Circuit: no coils left in hand? Throw again and every coil still crackling goes off at once
function shortCircuit() {
  const live = sparks.filter(s => s.st === 'buzz'); if (!live.length) { S.ui('no'); return; }
  for (const s of live) {
    const x = s.x, z = s.z; addRing(x, z, .2, 10, 2.3, 0, true); burst(x, 1, z, 30, C_TEAL, 5, 3, .5); starFx(x, 1.1, z, true, 0x9ffcf2); zapFx(pa.x, 1.2, pa.z, x, 1.1, z);
    for (const e of ents) { if (e.dying || e.hidden || e.st === 'intro') continue; const d = Math.hypot(e.a.x - x, e.a.z - z); if (d < 2.3) { const an = Math.atan2(e.a.x - x, e.a.z - z); hurtEnemy(e, pl.dmg * 1.6 * pl.spDmg, Math.sin(an) * 5, Math.cos(an) * 5, true); e.stun = Math.max(e.stun, e.cant ? .2 : .7); } }
    scene.remove(s.g); s.st = 'gone'; s.buzz = 0;
  }
  sparks = sparks.filter(s => s.st !== 'gone'); S.zap(1.6); S.crack(); addShake(.2); hitstop = .07; stamp('Short circuit'); jUnlock('m_short');
}

/* ---------- damage ---------- */
// the Sparkwire: a coil of the Static's live wire, thrown. It sticks in whatever it hits and crackles,
// arcing to anyone standing close. Two coils; each one winds back on its own.
let sparks = [];
const coilGeo = new THREE.TorusGeometry(.13, .035, 6, 14), coreGeo = new THREE.IcosahedronGeometry(.08, 0);
function spark(aimed) {
  if (pl.mute > 0) { muted(); return; }
  if (pl.spCh <= 0) { shortCircuit(); return; }
  if (pa.dashT > 0) return; pl.spCh--;
  const [mx, mz, mm] = moveInput(); if (mm && !aimed) pl.face = Math.atan2(mx, mz); autoAim(); pa.yaw = pl.face;
  const fx = Math.sin(pl.face), fz = Math.cos(pl.face), g = new THREE.Group();
  const coil = new THREE.Mesh(coilGeo, basic(0x3fd6c8, 1)), core = new THREE.Mesh(coreGeo, basic(0xfff4c0, 1));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, color: 0x6ff7e8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(.7);
  g.add(coil, core, glow); g.position.set(pa.x + fx * .5, 1.15, pa.z + fz * .5); scene.add(g);
  sparks.push({ x: g.position.x, z: g.position.z, vx: fx * 17, vz: fz * 17, t: .62, st: 'fly', g, coil, glow, on: null, buzz: 0, tick: 0 });
  pa.play('point', { react: true, speed: 2.4 }); pl.loud = Math.max(pl.loud, 1); S.spark(); rum(40, .1, .3);
  burst(g.position.x, 1.15, g.position.z, 6, C_TEAL, 3, 1.5, .25);
  if (tut && tut.step === 4) tutNext();
}
function sparkHits(e) { return e && !e.dying && !e.hidden && e.st !== 'intro'; }
// a jagged line of light from one point to another, gone in a blink
function zapFx(x1, y1, z1, x2, y2, z2) {
  const pts = [], n = 6; for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? .22 : 0; pts.push(new THREE.Vector3(x1 + (x2 - x1) * u + rnd(-j, j), y1 + (y2 - y1) * u + rnd(-j, j), z1 + (z2 - z1) * u + rnd(-j, j))); }
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x9ffcf2, transparent: true, depthTest: false })); l.renderOrder = 7;
  addFx(l, .14, (o, u) => { o.material.opacity = 1 - u; });
}
function sparkFrame(dt) {
  if (!sparks.length) return;
  for (const s of sparks) {
    s.coil.rotation.x += dt * 14; s.coil.rotation.y += dt * 9; s.glow.material.opacity = .55 + Math.random() * .45;
    if (s.st === 'fly') {
      s.x += s.vx * dt; s.z += s.vz * dt; s.t -= dt; s.g.position.set(s.x, 1.15, s.z);
      const e = ents.find(e => sparkHits(e) && Math.hypot(e.a.x - s.x, e.a.z - s.z) < e.r + .3);
      if (e) {
        hurtEnemy(e, pl.dmg * 1.1 * pl.spDmg, s.vx * .12, s.vz * .12); s.st = 'buzz'; s.on = e; s.buzz = 2.4; s.tick = .35; S.zap(1);
        starFx(s.x, 1.15, s.z, true, 0x9ffcf2); hitstop = Math.max(hitstop, .03);
      } else if (s.t <= 0 || Math.abs(s.x) > HN - .3 || Math.abs(s.z) > HN - .3 || !clearAt({ pillars: room.pillars, boxes: room.boxes, pools: [], plan: room.plan }, s.x, s.z, 0)) {
        s.st = 'buzz'; s.on = null; s.buzz = 1.6; s.tick = .2; s.g.position.y = .25; burst(s.x, .3, s.z, 8, C_TEAL, 2, 1, .3); S.zap(.6);
      }
      continue;
    }
    // crackling: stuck in someone, or lying on the floor
    s.buzz -= dt; s.tick -= dt;
    if (s.on) { if (sparkHits(s.on)) { s.x = s.on.a.x; s.z = s.on.a.z; s.g.position.set(s.x, 1.25, s.z); } else { s.on = null; s.g.position.y = .25; } }
    s.g.scale.setScalar(1 + Math.sin(time * 40) * .12);
    if (s.tick <= 0) {
      s.tick = .42; const d = pl.dmg * .34 * pl.spDmg, y = s.g.position.y;
      if (s.on) { hurtEnemy(s.on, d, 0, 0, false, true); s.on.stun = Math.max(s.on.stun, s.on.cant ? 0 : .18); }
      // the current jumps to the nearest other body within reach
      let best = null, bd = s.on ? 3.2 : 2.2;
      for (const o of ents) { if (o === s.on || !sparkHits(o)) continue; const dd = Math.hypot(o.a.x - s.x, o.a.z - s.z); if (dd < bd) { bd = dd; best = o; } }
      if (best) { zapFx(s.x, y, s.z, best.a.x, 1.1, best.a.z); hurtEnemy(best, d, 0, 0, false, true); }
      if (s.on || best) S.zap(.4); else burst(s.x, .3, s.z, 3, C_TEAL, 1.5, 1, .2);
      if (!s.on) zapFx(s.x, y, s.z, s.x + rnd(-.6, .6), .05, s.z + rnd(-.6, .6));
    }
  }
  sparks = sparks.filter(s => { if (s.st === 'buzz' && s.buzz <= 0) { scene.remove(s.g); burst(s.x, s.g.position.y, s.z, 10, C_TEAL, 2.5, 2, .35); return false; } return true; });
}
function clearSparks() { sparks.forEach(s => scene.remove(s.g)); sparks = []; }
// how a body takes a blow: where it came from and how heavy it was. Light foes flinch away from the side they were hit on,
// stagger under a heavy blow and are knocked flat by a sure double finisher. Bellwardens only give after their poise breaks.
function bodyReact(e, d, big, crit, soft) {
  const a = e.a, from = Math.atan2(pa.x - a.x, pa.z - a.z), rel = wrapA(from - a.yaw), light = e.t === 'f' || e.t === 'n' || e.t === 'g' || e.t === 'r';
  const flinch = () => { if (a.busy() && e.st === 'wind') return; a.play(Math.abs(rel) > 2.2 ? 'hurtB' : rel > .7 ? 'hurtL' : rel < -.7 ? 'hurtR' : 'hurt', { react: true, snap: true }); };
  if (soft) { if (!a.busy()) a.play('hurt', { react: true }); return; }
  if (light && big && crit) { a.yaw = from; a.play('knock', { snap: true }); e.stun = Math.max(e.stun, 1.55); e.st = 'rec'; e.stT = 0; if (e.tm) dropTm(e); addShake(.12); punch(a.x, a.z); a.afterimage(.6); return; }
  if (light && big) { a.yaw = from; a.play('stagger', { snap: true }); e.stun = Math.max(e.stun, .7); e.st = 'rec'; e.stT = 0; if (e.tm) dropTm(e); return; }
  if (e.t === 'b') { e.poise = (e.poise ?? 3) - (big ? 1 : .25); if (e.poise <= 0) { e.poise = 3; a.yaw = from; a.play('stagger', { snap: true, speed: .8 }); e.stun = Math.max(e.stun, 1.1); e.st = 'rec'; e.stT = 0; texts.push({ x: a.x, y: 2.9, z: a.z, t: 1, s: 'POISE BROKEN', c: '#e6e0c8', big: true }); S.crack(); addShake(.15); punch(a.x, a.z, .5); return; } }
  if (e.cant) { e.poise = (e.poise ?? 6) - (big ? 1 : .2); if (e.poise <= 0 && e.st !== 'strung') { e.poise = 6; a.slots = []; a.play('stagger', { snap: true, speed: .75 }); e.stun = Math.max(e.stun, 1.4); if (e.st === 'ring' || e.st === 'reel') { e.st = 'idle'; e.cd = 1.6; } texts.push({ x: a.x, y: 3.1, z: a.z, t: 1.1, s: e.p2done ? 'THE STRINGS SLIP' : ED[e.t].name.replace('Cantor ', '').toUpperCase() + ' STAGGERS', c: '#e6e0c8', big: true }); S.crack(); addShake(.2); punch(a.x, a.z, .6); return; } }
  if (!e.cant || !a.busy()) flinch();
}
// waking: the glaze on a Stilled thins as it's hurt, and the person underneath starts to show through
function wakeMark(e) { if (!e.wm) { e.wm = flat(ringGeo, basic(0xffcf8a, .0, true), e.a.x, e.a.z, .7); } const on = wakeable(e) && state === 'play'; if (on) hint('wake'); e.wm.material.opacity += ((on ? .85 : 0) - e.wm.material.opacity) * .2; e.wm.position.set(e.a.x, .04, e.a.z); e.wm.scale.setScalar(.7 + Math.sin(time * 5) * .06); if (e.dying && e.wm) { scene.remove(e.wm); e.wm = null; } }
function wakeFrame(e) {
  if ('fgr'.includes(e.t)) wakeMark(e);
  const a = e.a; if (!a.fm || e.t === 'v' || e.t === 'w' || e.cant) return; const k = Math.max(0, e.hp / e.maxhp), w = 1 - k;
  a.wakeK = .2 + .8 * k; // the porcelain draws back toward the hands and throat
  for (const f of a.fm) { if (!f.orig) f.orig = f.base.clone(); f.base.setRGB(f.orig.r * (1 + .32 * w), f.orig.g * (1 + .06 * w), f.orig.b * (1 - .34 * w)); } // and the white warms toward skin
}
// a camera punch: for a big moment the view leans in toward where it happened, then settles back out
const camPunch = { t: 0, x: 0, z: 0, w: .35 };
function punch(x, z, t = .45, w = .35) { camPunch.t = Math.max(camPunch.t, t); camPunch.x = x; camPunch.z = z; camPunch.w = w; }
// waking: a Stilled that is nearly woken (a quarter of its glaze left) and knocked senseless can be reached instead of broken.
// Strike next to it and Ode puts a hand to the glaze. It kneels, the white goes out of it, and it goes home.
const wakeable = e => 'fgr'.includes(e.t) && !e.dying && !e.waking && e.st !== 'cling' && e.hp <= e.maxhp * .25 && e.stun > 0;
function wakeTarget() { let b = null, bd = 1.9; for (const e of ents) { if (!wakeable(e)) continue; const d = dist(pa, e.a); if (d < bd) { bd = d; b = e; } } return b; }
// Ode talks to himself, rarely: one line at a time, never more than one every 25 s, and no line twice in a run
const ODE_SAYS = {
  wake: ['Morning.', 'There you are.', 'Take your time. Breathe.', 'Loud is allowed. Go on.'],
  low: ['Not yet.', 'Still here. Still lit.', 'Hum it wrong, Ode.', 'Keep it lit.'],
  clear: ['Quiet. The good kind.', 'That\'s one.', 'Somebody tell Calder.', 'Still lit.'],
  hollis: ['I heard you. Still not coming.', 'Look all you want.'], echo: ['Friend or foe?', 'Which one of us is real?'], slipped: ['Sleep well. All of you.'], chalk: ['Keep it lit. I will.', 'Thank you, whoever you are.'], uncalled: ['Vesper!', 'You came.'], seen: ['Sorry. Sorry. Okay.'], fell: ['Hello, me.'],
  t_dark: ['Just me and the torch, then.'], sneak: ['Shh.', 'Hear that? No.', 'Quiet as Sable.'], ruleBroke: ['I don\'t remember agreeing to that.', 'Wrong. Mark me wrong.', 'That one\'s yours. Have it back.'], hear: ['I hear you. I hear you.'], throat: ['…', '(Ode can\'t make a sound.)'], signal: ['Burning signal bright.', 'See that, Calder?'], foe_see: ['Is that… me?', 'My hands. Its hands.'], foe_down: ['Not my hands.', 'Friend or foe. Foe.'], binder: ['Wire. Get it off.'], wire_snap: ['Snapped it.'], glaze_off: ['Breaking off the glaze.', 'Off. Get off.'], t_hands: ['Off the walls.', 'What will they take tonight.'], t_lullaby: ['Don\'t drift off.', 'Keep the lamp lit. Keep it lit.'], t_lullaby_nod: ['No. Up. Up.'], namestone: ['That\'s my name.', 'Not yet. Not ever.'], namestone_break: ['I\'m not kept.'], kilndoor: ['Breathe. Loud as you like.'], petition: ['I\'ll sign it.'], t_firing: ['It\'s warm in here. It shouldn\'t be.', 'They fired people in these.'], t_vigil: ['Sorry. I have to.'], t_vigil_out: ['Go home. They\'re not coming back.', 'Get up. The vigil\'s over.'], t_session: ['I don\'t recognise this court.', 'Objection.'], relic: ['Somebody carried this a long way.', 'I\'ll keep it lit for you.', 'Thank you, whoever you were.'], button: ['That was me. That was me.'], lanterns: ['Lamplight, carry me.', 'Go on. Up you go.'], t_lamp: ['Somebody\'s still keeping lamps.'], t_kites: ['I see you too.'], torn: ['Not today.', 'I don\'t come home on a string.']
};
function bark(k, ch = 1) {
  if (!run || state !== 'play' || (run.barkT || 0) > time || Math.random() > ch || !ODE_SAYS[k]) return; const L = ODE_SAYS[k].filter(s => !(run.barked || []).includes(s)); if (!L.length) return;
  const s = L[ri(L.length)]; (run.barked = run.barked || []).push(s); run.barkT = time + 25; texts.push({ x: pa.x, y: 2.5, z: pa.z, t: 2.2, s: '"' + s + '"', c: '#bfeee6', big: false });
}
function doWake(e) {
  pl.atkCd = 1.05; pl.atkT = .9; pl.combo = 0; pl.comboT = 0; pa.yaw = pl.face = Math.atan2(e.a.x - pa.x, e.a.z - pa.z); pl.inv = Math.max(pl.inv, 1);
  e.waking = true; e.stun = Math.max(e.stun, 2); e.a.yaw = Math.atan2(pa.x - e.a.x, pa.z - e.a.z);
  pa.play('reach', { snap: true, onHit: () => finishWake(e) }); A.tone(330, .9, 'sine', .05, 110); punch(e.a.x, e.a.z, .9);
}
function finishWake(e) {
  if (e.dying || !ents.includes(e)) return; const a = e.a;
  e.dying = 2.4; e.woke = 1; e.hp = 0; run.kills++; gainXp(2); run.woken = (run.woken || 0) + 1; save.woken = (save.woken || 0) + 1; if (save.proj.shrine) run.embers += 2;
  a.slots = []; a.play('kneel', { snap: true }); a.wakeK = 0; dropOrbs(a.x, a.z, ED[e.t].ember * 2 + 2);
  bark('wake', .35); pl.hp = Math.min(pl.maxhp, pl.hp + 6); texts.push({ x: a.x, y: 2.6, z: a.z, t: 1.6, s: 'WOKEN', c: '#ffd9a0', big: true }); texts.push({ x: pa.x, y: 2.3, z: pa.z, t: 1, s: '+6', c: '#ff9a7a' });
  burst(a.x, 1, a.z, 40, [1, .85, .6], 1.6, 2.2, 1.2); S.reward('gift'); pa.afterimage(.6); lore('lo_wake'); jUnlock('m_wake'); chain(2);
}
function hurtEnemy(e, d, kx, kz, big, soft, noGauge) {
  if (e.t === 'y' && pl.bound && pl.bound.e === e && d > 0) { unbind('snap'); e.stun = Math.max(e.stun, .7); }
  if (pl.quiet && !e.cant && e.hp >= e.maxhp && d > 0) d *= 1.5;
  if (e.sleep && d > 0) { d *= 2.5; texts.push({ x: e.a.x, y: 2.9, z: e.a.z, t: 1.1, s: 'UNHEARD', c: '#3fd6c8', big: true }); hitstop = Math.max(hitstop, .06); if (happen && happen.k === 'asleep') happen.sneaks = (happen.sneaks || 0) + 1; wakeUp(e, 3.2); } // Aurel's deaf ears: they never heard you coming
  if (happen && happen.k === 'count' && happen.st === 1 && d > 0 && !e.cant) d *= 1.5; // struck between tolls
  if (happen && happen.k === 'chorus' && happen.st === 1 && d > 0 && !e.cant) d *= 1.25; // in the humming of the woken
  if (e.ward > 0) { d *= .5; if (Math.random() < .5) burst(e.a.x, 1.2, e.a.z, 3, [.7, .5, 1], 1, 1, .3); }
  if (e.inv > 0) { if (Math.random() < .4) burst(e.a.x, 1.4, e.a.z, 4, [.7, .5, 1], 1.5, 1, .3); return; }
  if (pl.candle && e.honoured) d *= 1.4; if (pl.plate && e.cant) d *= 1.2;
  if (e.cant && !e.dying) { if (e.t === 'i' && e.rule && d > 0 && !noGauge) e.rule.hits++; if (e.t === 'a' && d > 0 && !noGauge) { if (e.heard > 1.5 && e.st !== 'fallen' && e.st !== 'trans') { d *= 2.2; texts.push({ x: e.a.x, y: 3.1, z: e.a.z, t: 1.3, s: 'HE NEVER HEARD YOU', c: '#3fd6c8', big: true }); hitstop = Math.max(hitstop, .08); S.crack(); dropTm(e); if (e.tmR) { scene.remove(e.tmR); e.tmR = null; } e.a.sink = 0; e.st = 'fallen'; e.stT = 1.1; e.a.slots = []; e.a.play('stagger', { snap: true, speed: .8 }); bark('sneak', 1); hint('sneak'); } aurelHear(e, pa.x, pa.z, 'hit'); } if (e.vuln > 0) d *= 1.5; if (e.shielded) d *= .3; if (e.coats > 0 && d > 0) d = crackCoat(e, d); }
  if (e.held > 0) d *= 1.5;
  const crit = pl.critNow || Math.random() < pl.crit; if (crit) d *= 2;
  // Shatter: a finisher on something stunned or seized and already cracked breaks it outright
  if (big && !soft && (e.stun > 0 || e.held > 0) && !e.cant && e.hp - d < e.maxhp * .3 && e.hp - d > 0) { d = e.hp; texts.push({ x: e.a.x, y: 2.6, z: e.a.z, t: 1.1, s: 'SHATTER', c: '#e6e0c8', big: true }); punch(e.a.x, e.a.z, .5); shards(e.a.x, 1.1, e.a.z, 22, 4); S.shatter(); hitstop = Math.max(hitstop, .12); impactT = .05; jUnlock('m_shatter'); hint('shatter'); }
  d = Math.round(d); if (e.cant && !e.dying) { const nx = (e.phase || 1) === 1 ? .66 : e.phase === 2 ? .33 : 0; if (nx && e.hp - d < e.maxhp * nx) d = Math.max(1, Math.ceil(e.hp - e.maxhp * nx) + 1); } e.hp -= d; // a phase ends on its notch, never past it
  if (!noGauge && pl && pl.vg < 1) { pl.vg = Math.min(1, pl.vg + d / 420 * pl.vgain * (1 + .08 * (save.vesLv || 0))); if (pl.vg >= 1) { stamp('Vesper is listening'); hint('vesper'); S.layer('glaze'); } }
  if (d > 0 && !soft) { hitFx('slash', e.a.x, 1.25, e.a.z, crit ? 0xfff2c0 : big ? 0xd8fff8 : 0x7ff5e8, (big || crit ? 2.6 : 1.7) * (e.cant ? 1.4 : 1), rnd(-.9, .9)); if (big || crit) hitFx('ring', e.a.x, .06, e.a.z, crit ? 0xffd890 : 0x4fe8d8, 2.6); }
  e.a.flash = 1; e.a.flashCol = [1, 1, 1]; e.a.burst = Math.max(e.a.burst || 0, .9); if (e.a.play && e.hp > 0) bodyReact(e, d, big, crit, soft);
  const heavy = e.t === 'b' || e.cant; e.kx += kx * (heavy ? .3 : 1); e.kz += kz * (heavy ? .3 : 1);
  // blows landing on the same foe in quick succession add up in one number that swells, instead of a cloud of digits
  if (e.dt && e.dt.t > .5 && texts.includes(e.dt) && !crit) { e.dt.n += d; e.dt.s = '' + e.dt.n; e.dt.t = .9; e.dt.age = 0; e.dt.big = e.dt.n >= 25; e.dt.x = e.a.x; e.dt.z = e.a.z; }
  else { e.dt = { x: e.a.x + rnd(-.25, .25), y: 2.1, z: e.a.z + rnd(-.25, .25), t: .9, n: d, s: crit ? d + '!' : '' + d, c: crit ? YEL : soft && d < 6 ? '#b9b4a6' : '#f2eee0', big: crit || d >= 25 }; texts.push(e.dt); }
  burst(e.a.x, 1.1, e.a.z, soft ? 3 : 8, C_INK, 2.5, 2.5, .45); if (!soft || crit) S.hit(big, crit);
  e.hitT = soft ? .12 : .24; e.hitBig = !!big; e.hitA = Math.atan2(e.a.x - pa.x, e.a.z - pa.z); starFx(e.a.x - Math.sin(e.hitA) * .25, 1.15, e.a.z - Math.cos(e.hitA) * .25, big || crit, crit ? 0xffe7a0 : 0xffffff);
  if (!soft) { const cx = e.a.x - Math.sin(e.hitA) * .22, cz = e.a.z - Math.cos(e.hitA) * .22, mv = pl && pl.move, wc = crit ? [1, .85, .5] : C_TEAL;
    spray(cx, 1.15, cz, kx || Math.sin(e.hitA), kz || Math.cos(e.hitA), big ? 11 : 6, wc, big ? 5.5 : 4);
    const tilt = mv === 'upcut' ? 1.1 : mv === 'slam' || mv === 'smash' ? 1.45 : mv === 'jab' || mv === 'thrust' || mv === 'stab2' || mv === 'lunge' || mv === 'gore' ? 0 : mv === 'sweep' || mv === 'backsweep' || mv === 'pikeSweep' || mv === 'rake' ? .05 : mv === 'cutR' ? .9 : mv === 'cutL' ? -.9 : pl.clip === 'slash2' ? -.4 : .4;
    slashMark(cx, 1.15, cz, e.hitA, tilt, big || crit, crit ? 0xffe7a0 : 0xd8fff9); }
  if (e.t !== 'v' && e.t !== 'w' && !soft) shards(e.a.x, 1.1, e.a.z, crit ? 4 : 1, 2); if (crit) S.crack();
  if (e.hp <= 0 && !e.dying) {
    e.dying = 1.3; run.kills++; hitFx('pillar', e.a.x, 1.3, e.a.z, e.cant ? 0xb48cff : 0x9ff5ea, e.cant ? .9 : .32); hitFx('ring', e.a.x, .06, e.a.z, 0xd8fff8, e.cant ? 6 : 3.4); if (happen && happen.k === 'flowers' && happen.st < 2 && happen.F && happen.F.length < 14) happen.grow.push([e.a.x, e.a.z]); if (e.t === 'y') verse('k_robe'); if (e.t === 'o') foeDown(e); gainXp(e.cant ? 25 : e.t === 'b' ? 10 : 1); if (e.stone) crumbleStone(e.stone); if (e.a.play) { e.a.slots = []; e.a.play(e.cant ? 'die' : crit ? 'dieTwist' : big ? 'dieBack' : 'die', { snap: true }); } dropOrbs(e.a.x, e.a.z, ED[e.t].ember); lore('lo_glint'); if ('fgrb'.includes(e.t)) setTimeout(() => wakeGhost(e.a.x, e.a.z, e.t === 'b'), 420); if (e.t === 'f' || e.t === 'b' || e.t === 'g' || e.t === 'r') maybeLost(e.a.x + rnd(-.4, .4), e.a.z + rnd(-.4, .4)); lore(e.t === 'f' || e.t === 'g' || e.t === 'r' ? 'lo_stilled' : e.t === 'v' ? 'lo_moth' : e.t === 'w' ? 'lo_kite' : e.t === 'b' ? 'lo_warden' : 'lo_seven'); if (pl.leech) pl.hp = Math.min(pl.maxhp, pl.hp + pl.leech);
    if (!e.cant && Math.random() < (pl.hp < pl.maxhp * .4 ? .14 : .05)) { const [bx, bz] = [e.a.x, e.a.z]; spawnPick('balm', bx, bz, { col: '#ff9a7a', small: true, on: () => { const h = 10; pl.hp = Math.min(pl.maxhp, pl.hp + h); S.pickup('balm'); texts.push({ x: pa.x, y: 2.3, z: pa.z, t: .9, s: '+' + h, c: '#ff9a7a', big: false }); } }); }
    burst(e.a.x, .9, e.a.z, 26, C_INK, 3.5, 3, .9); A.tone(90, .3, 'sawtooth', .06, -50);
    if (e.warden) wardenFall(e);
    if (e.cant) {
      shots.forEach(s => { scene.remove(s.m); scene.remove(s.h); }); shots = []; rings.forEach(r => scene.remove(r.m)); rings = []; clearLines(e);
      ents.forEach(o => { if (o !== e && !o.dying) { o.dying = 1.3; if (o.a.play) o.a.play('die', { snap: true }); } }); tele.forEach(t => scene.remove(t.m)); tele = [];
      clearBossFx(); S.bossFall(); rum(900, 1, 1); addShake(.35); hitstop = .3; impactT = .08; $('boss').classList.add('hidden'); boss = null; sceneT = null; document.body.classList.remove('cine');
      if (e.t === 'k') { // the gate breaks: the end of chapter one, and the way into the inner city
        save.wins++; save.scrap += 3; { const T5 = TAPES.find(t => t.d === 5); if (!save.tapes.includes(T5.id)) takeTape(T5); } store(); stamp('+3 scrap'); jUnlock('gate_broken');
        queueVision('gate'); showBanner('ORSOLO FALLS SILENT', save.robe ? 'The gate is open. The inner city is past it.' : 'The gate is open. His robe lies where he fell.');
        if (!save.robe) { const rx = e.a.x, rz = e.a.z, rm = run.room; setTimeout(() => { if (state !== 'play' || !run || run.room !== rm) return; spawnPick('robe', rx, rz, { col: '#8a5cff', on: () => takeRobe() }); hint('robe'); }, 1400); }
      } else if (e.t !== 'h') guardFall(e);
      else { winT = 3.6; showBanner('HOLLIS FALLS SILENT', 'The hum stops.'); A.music.stinger(3); }
    }
  }
}
// Every Cantor was somebody who came to tear them down. The robe is power, and the robe is how they get you.
function takeRobe() {
  save.robe = 1; save.charm = 'robe'; pl.dmg *= 1.35; pl.robe = true; store(); lore('lo_robe'); jUnlock('robe');
  showBanner('', '"It fits you. It always fits."  · Hollis'); A.tone(55, 2.2, 'sawtooth', .07, -10); addShake(.2); pa.seize = 1; pa.flash = 1; pa.flashCol = [.6, .4, 1];
  burst(pa.x, 1.1, pa.z, 60, [.6, .4, 1], 3, 3, .9); stamp("Orsolo's robe");
}
function hurtPlayer(d, src = 'the Stillness', noInv) {
  if (!noInv && pa.dashT > 0 && pl.obCd <= 0 && state === 'play' && winT <= 0) offBeat();
  if ((pl.inv > 0 && !noInv) || state !== 'play' || winT > 0) return;
  if (pl.skinUp && !noInv) { pl.skinUp = false; pl.inv = .6; stamp('Salt Skin'); shards(pa.x, 1.1, pa.z, 8, 2.5); S.crack(); return; } d = Math.max(1, Math.round(d * (1 - pl.dr) * (1 - unb()))); pl.hp -= d; if (pl.hp > 0 && pl.hp < pl.maxhp * .3) bark('low', .5); if (!noInv) pl.inv = .7;
  run.cause = src; run.roomDmg += d; run.dmgBy[src] = (run.dmgBy[src] || 0) + d; if (!noInv && pl.hp > 0 && pl.hp < pl.maxhp * .4) bleed(.4, .45);
  pa.flash = 1; pa.flashCol = [1, .25, .2]; if (!noInv) { addShake(.14); hitstop = .06; pa.burst = 1.2; pa.seize = Math.max(pa.seize, .5); hurtT = .45; { const f = nearestFoe(pa.x, pa.z, null, 6), rel = f ? wrapA(Math.atan2(f.a.x - pa.x, f.a.z - pa.z) - pa.yaw) : 0; pa.play(!f ? 'hurt' : Math.abs(rel) > 2.2 ? 'hurtB' : rel > .7 ? 'hurtL' : rel < -.7 ? 'hurtR' : 'hurt', { react: true, snap: true }); } comboN = 0; } else hurtT = Math.max(hurtT, .15);
  texts.push({ x: pa.x, y: 2.3, z: pa.z, t: .9, s: '-' + d, c: RED, big: true }); if (!noInv) { shards(pa.x, 1.1, pa.z, 4, 2); starFx(pa.x, 1.2, pa.z, false, 0xff8a8a); } S.hurt(); rum(noInv ? 70 : 220, noInv ? .2 : .9, noInv ? .2 : .6);
  if (pl.wind > 0 && pl.hp > 0 && pl.hp < pl.maxhp * .3) { pl.hp = Math.min(pl.maxhp, pl.hp + pl.wind); texts.push({ x: pa.x, y: 2.5, z: pa.z, t: 1.2, s: 'Second wind +' + pl.wind, c: '#c9a8ff', big: true }); pl.wind = 0; S.reward('mend'); }
  if (pl.hp > 0 && pl.hp < pl.maxhp * .35) hint('lowhp');
  // a lamp going out makes a sound, and the dragon knows it: once a run, sometimes, Vesper comes without being called
  if (pl.hp > 0 && pl.hp < pl.maxhp * .25 && save.vesperSeen && !run.vesRoll && !vesper && !talk) { run.vesRoll = 1; if (Math.random() < (window.__uncalled ?? .45)) { const g0 = pl.vg; pl.vg = 1; callVesper(); if (vesper) { pl.vg = g0; run.vesUncalled = 1; run.outs = [...(run.outs || []), 'uncalled'];
    pl.hp = Math.min(pl.maxhp, pl.hp + 15); pl.inv = Math.max(pl.inv, 1.2); obSlow = Math.max(obSlow, .8); showBanner('UNCALLED', 'Nobody called. Vesper came anyway. Dragons know the sound of a lamp going out. (+15)'); bark('uncalled'); lore('lo_uncalled'); } else pl.vg = g0; } }
  if (pl.hp <= 0 && pl.relic && pl.relic.button === 1) { pl.relic.button = 2; pl.hp = Math.round(pl.maxhp * .3); pl.inv = 1.6; echoTakes(); return; }
  if (pl.hp <= 0) { pl.hp = 0; pa.slots = []; pa.play('die', { snap: true }); rum(700, 1, .4); hitstop = .16; obSlow = Math.max(obSlow, 1.4); addShake(.3); burst(pa.x, 1, pa.z, 30, C_TEAL, 2.2, 1.6, 1); die(); } // the world slows as the lamp goes down
}
function rankLine() { const r = rank(), nx = RANK_XP[r], R = RANKS[r]; return `<p style="grid-column:1/-1;margin:8px 0 0;font:12px/1.4 var(--mono,monospace);letter-spacing:.08em;opacity:.75;text-align:center">RANK ${r}${nx != null ? ` · ${nx - (save.xp || 0)} to rank ${r + 1}: ${R.n}` : ' · the last rank'}</p>`; }
// what the run was for: the rank bar filling with what this run earned, a record if there was one, and the next thing
// at camp the glints will buy. Every run, even a short one, sends Ode home with something
function homeLine(won) {
  const xp = save.xp || 0, r = rank(), lo = RANK_XP[r - 1] || 0, hi = RANK_XP[r], got = Math.max(0, xp - (run.xp0 ?? xp));
  const u1 = hi != null ? (xp - lo) / (hi - lo) : 1, u0 = hi != null ? Math.max(0, Math.min(u1, (xp - got - lo) / (hi - lo))) : 1;
  const notes = [];
  if (!won && run.room > (run.far0 ?? 99) && run.far0 > 0) notes.push(`<strong style="color:#3fd6c8">Further than ever</strong> · room ${run.room}`);
  const bench = UPG.filter(u => (save[u.k] || 0) < u.max && (u.who !== 'sable' || sable)).map(u => [u, cost(save[u.k] || 0)]).sort((a, b) => a[1] - b[1]);
  if (bench.length) { const ok = bench.filter(([, c]) => c <= save.embers), [u, c] = ok.length ? ok[ok.length - 1] : bench[0];
    notes.push(ok.length ? `At camp you can make <strong>${u.n}</strong> (${c} ✦) · ${u.d.toLowerCase()}` : `<strong>${c - save.embers} ✦</strong> more for <strong>${u.n}</strong> · ${u.d.toLowerCase()}`); }
  const bar = `<p class="home" style="grid-column:1/-1;margin:0;background:#0c0e0c;padding:12px 16px 14px;text-align:left"><span style="display:flex;justify-content:space-between;font:11px/1 var(--mono,monospace);letter-spacing:.16em;opacity:.8;text-transform:uppercase"><span>Rank ${r}${got ? ` · +${got} this run` : ''}</span><span>${hi != null ? `${hi - xp} to ${RANKS[r].n}` : 'the last rank'}</span></span>`
    + `<span style="display:block;position:relative;height:6px;margin-top:9px;background:rgba(230,224,200,.12)"><span style="position:absolute;left:0;top:0;bottom:0;width:${u0 * 100}%;background:rgba(63,214,200,.45)"></span><span class="rkFill" data-w="${u1 * 100}" style="position:absolute;left:${u0 * 100}%;top:0;bottom:0;width:0;background:#3fd6c8;box-shadow:0 0 10px #3fd6c8;transition:width 1.1s cubic-bezier(.2,.8,.2,1) .9s"></span></span>`
    + notes.map(n => `<span style="display:block;margin:9px 0 0;font:12px/1.45 var(--mono,monospace);opacity:.85">${n}</span>`).join('') + '</p>';
  return bar;
}
function endStats(el, won) {
  const where = won ? 'The Spire' : dname().replace('THE ', '').toLowerCase();
  const items = [[where, 'reached', 0], [run.kills, 'stilled woken', 1], [run.best, 'best chain', 1], [run.embers, 'glints carried', 1]];
  $(el).innerHTML = items.map(([v, l, n], i) => `<div><b data-v="${n ? v : ''}" style="${n ? '' : 'font-size:22px;line-height:34px;text-transform:uppercase'}">${n ? 0 : v}</b><span>${l}</span></div>`).join('') + homeLine(won);
  requestAnimationFrame(() => requestAnimationFrame(() => $(el).querySelectorAll('.rkFill').forEach(f => { const u0 = parseFloat(f.style.left); f.style.width = Math.max(0, +f.dataset.w - u0) + '%'; })));
  $(el).querySelectorAll('b[data-v]').forEach((b, i) => { if (b.dataset.v === '') return; const to = +b.dataset.v, t0 = performance.now() + 300 + i * 180;
    const step = now => { const u = Math.min(1, Math.max(0, (now - t0) / 700)); b.textContent = Math.round(to * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(step); else if (to) S.blip(1 + i * .2); }; requestAnimationFrame(step); });
}
function logRoom() { const L = run.log[run.log.length - 1]; if (L && !L.t) { L.t = +(time - run.roomT0).toFixed(1); L.dmg = run.roomDmg; } }
function endTalkNow() { if (!talk) return; talk = null; $('dlg').classList.add('hidden'); document.body.classList.remove('cine'); } // dying or winning mid-line: the dialogue box must not stay over the end screen
function die(quit) {
  endTalkNow(); logRoom(); run.quit = !!quit; run.won = false; state = 'dead'; afterRun = quit ? null : 'death'; ['tb', 'boss', 'hud'].forEach(i => $(i).classList.add('hidden')); save.runs++; if (!quit) { save.deaths++; S.gone(); }
  save.last = { cause: quit ? '' : run.cause, room: run.room, ch: run.ch, where: dname(), won: false, quit: !!quit }; save.lastHappen = run.happened || []; save.lastOuts = run.outs || []; save.lastTrb = run.trbSeen || []; save.lastRelics = run.relics || []; save.furthest = Math.max(save.furthest, run.room); save.embers += payRules(); save.best = Math.max(save.best, run.best); store();
  { const q = $('deadQuote'), got = PAGES.filter(P => save.pages.includes(P.id)); if (got.length && Math.random() < .7) { const P = got[ri(got.length)], i = ri(P.lines.length - 1); q.innerHTML = `${P.lines[i]}<br>${P.lines[i + 1]}<small>${P.from} · ${P.n}</small>`; } else q.textContent = 'Not yet. The Static pull you out before the hush can keep you.'; }
  endStats('deadStats', false); $('deadCause').textContent = quit ? 'You walked away. The Static carried you home.' : `Silenced${run.cause ? ' by ' + run.cause : ''} in ${dname().toLowerCase().replace(/^the /, 'the ')}.`;
  playtestBlock('dead'); setTimeout(() => { if (state === 'dead') show('dead'); }, quit ? 0 : 1900);
}
function win() {
  endTalkNow(); logRoom(); banner = null; run.won = true; state = 'won'; afterRun = 'win'; ['tb', 'hud'].forEach(i => $(i).classList.add('hidden')); save.runs++; save.ends = (save.ends || 0) + 1; save.last = { cause: '', room: ROOMS, where: SPIRE.name, won: true, quit: false }; save.lastHappen = run.happened || []; save.lastOuts = run.outs || []; save.lastTrb = run.trbSeen || []; save.lastRelics = run.relics || []; save.furthest = ROOMS; save.embers += payRules(true); save.best = Math.max(save.best, run.best); store();
  const robed = save.charm === 'robe'; $('winH').textContent = robed ? 'The robe fits' : 'Halcyon is loud';
  $('winQ').textContent = robed ? 'Hollis falls silent, and the Spire goes quiet around you. The robe is warm. The seat is warm. Somewhere far below, somebody lights a lamp on the old signal tower, and it isn\'t you. The robe was white. The wire was teal. You can\'t tell any more which voice was yours.' : 'Hollis falls silent, and for the first time in nine years the note breaks. All over the city the glaze cracks at once, and people who forgot their own voices start, very quietly, to use them.';
  if (run.rules.length) $('winQ').textContent += ` Under ${run.rules.length} of the Seven Rules: +${run.ruleExtra} glints, +${run.rules.length} scrap.`;
  endStats('winStats', true); playtestBlock('win'); show('win');
}

/* ---------- playtest: rating, notes, a report to copy ---------- */
const VERSION = 'v0.8 playtest';
let fpsN = 0, fpsT = 0, fpsNow = 0;
function playtestBlock(where) {
  const pt = $('pt'); $(where === 'dead' ? 'deadPT' : 'winPT').appendChild(pt); pt.dataset.rating = ''; $('ptNote').value = ''; $('ptOk').textContent = '';
  pt.querySelectorAll('.rate button').forEach(b => b.classList.remove('on'));
}
function report() {
  const r = run, fps = r.fps.length ? Math.round(r.fps.reduce((a, b) => a + b, 0) / r.fps.length) : 0, mins = ((time - r.t0) / 60).toFixed(1);
  const L = [
    `UNQUIET ${VERSION} report · ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
    `Device: ${inputMode === 'pad' ? 'controller' : inputMode === 'touch' ? 'touch' : 'keyboard/mouse'} · ${innerWidth}x${innerHeight} @${devicePixelRatio || 1}x · detail ${['low', 'medium', 'high'][O.q]} · avg ${fps} fps · unbroken ${O.assist ? Math.round(unb() * 100) + '%' : 'off'} · aim assist ${['off', 'light', 'strong'][O.aim]}`,
    `Result: ${r.won ? 'SILENCED HOLLIS' : r.quit ? 'abandoned' : 'gone quiet, silenced by ' + r.cause} · room ${r.room}/${ROOMS} (${dname()}) · ${mins} min · run #${save.runs}`,
    `Stilled woken ${r.kills} · best chain ${r.best} · glints ${r.embers} · max HP ${pl.maxhp} · upgrades wire ${save.hpLv}, oil ${save.dmgLv}, mirror ${save.forkLv}`,
    `Audio: ${A.music.status()} · music ${Math.round(O.mus * 100)}%, sound ${Math.round(O.sfx * 100)}%`,
    `Gifts: ${r.boons.join(', ') || 'none'}`,
    `Damage taken from: ${Object.entries(r.dmgBy).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ') || 'nothing'}`,
    'Rooms:', ...r.log.map(x => `  ${x.room}. ${x.where} [${x.reward}] ${x.t || '-'}s, took ${x.dmg} damage`),
    `Feel: ${$('pt').dataset.rating ? $('pt').dataset.rating + '/5' : 'not rated'}`,
    `Notes: ${$('ptNote').value.trim() || '-'}`
  ];
  return L.join('\n');
}
function saveReport(txt) { let all = []; try { all = JSON.parse(localStorage.getItem('unquiet-reports')) || []; } catch (e) { } all.push(txt); try { localStorage.setItem('unquiet-reports', JSON.stringify(all.slice(-20))); } catch (e) { } }
async function copyText(t, ok) { try { await navigator.clipboard.writeText(t); ok.textContent = 'Copied. Paste it to the team.'; } catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok.textContent = 'Copied.'; } catch (e2) { ok.textContent = 'Could not copy. Select the text and copy it.'; } ta.remove(); } }
document.querySelectorAll('#pt .rate button').forEach(b => b.onclick = () => { $('pt').dataset.rating = b.dataset.r; document.querySelectorAll('#pt .rate button').forEach(x => x.classList.toggle('on', +x.dataset.r <= +b.dataset.r)); S.blip(.6 + b.dataset.r * .15); });
$('ptCopy').onclick = () => { const t = report(); saveReport(t); copyText(t, $('ptOk')); };
$('ptNote').addEventListener('keydown', e => e.stopPropagation());
const leaveEnd = () => { if (run && run.log && !run.saved) { run.saved = true; saveReport(report()); } };

/* ---------- boons ---------- */
function offerBoons(who) {
  state = 'boon'; ['tb', 'hud'].forEach(i => $(i).classList.add('hidden'));
  const pool = BOONS.filter(b => !who || b.g === who), pick = [];
  if (pl.hp > pl.maxhp * .7) { const k = pool.findIndex(b => b.n === 'Calder\'s Fire'); if (k >= 0) pool.splice(k, 1); }
  if (pl.skin) { const k = pool.findIndex(b => b.n === 'Salt Skin'); if (k >= 0) pool.splice(k, 1); }
  if (pl.chill) { const k = pool.findIndex(b => b.n === 'Frost Antler'); if (k >= 0) pool.splice(k, 1); } // a second one would do nothing
  while (pick.length < 3 && pool.length) pick.push(pool.splice(ri(pool.length), 1)[0]);
  const c = $('cards'); c.innerHTML = ''; $('boonKick').textContent = who ? `${GIVERS[who][0]} offers` : 'a gift from the Static';
  for (const b of pick) {
    const bright = Math.random() < (who ? .35 : .2) && b.n !== 'Calder\'s Fire' && b.n !== 'Static Step' && b.n !== 'Salt Skin' && b.n !== 'Frost Antler', G = GIVERS[b.g];
    const el = document.createElement('button'); el.className = 'card' + (bright ? ' bright' : ''); el.style.setProperty('--gc', G[1]); const i = c.children.length + 1;
    el.innerHTML = `<span class="key">[${i}]</span><div class="ico"><svg viewBox="0 0 24 24">${icon(b.n)}</svg></div><h3>${b.n}</h3><div class="kind">${bright ? 'bright · ' : ''}${KIND[b.n] || 'gift'} · from ${G[0]}${(() => { const k = run.boons.filter(x => x === b.n).length; return k && b.n !== 'Calder\'s Fire' ? ` · <b style="color:var(--gc)">held ×${k}, stacks</b>` : ''; })()}</div><p>${b.d}${bright ? ' <b>Half again as strong.</b>' : ''}</p>`;
    el.onclick = () => { if (state !== 'boon') return; b.f(bright ? 1.5 : 1); S.reward('gift'); A.music.stinger(1); rum(120, .2, .5); show(null); if (touch) $('tb').classList.remove('hidden'); $('hud').classList.remove('hidden'); state = 'play'; run.boons.push(b.n); openDoors(); };
    c.appendChild(el);
  }
  show('boon'); S.ui('ok'); hint('gift');
}

/* ---------- the lampbearer's kit: turning shots back, the Comet, burning ground, Hollis's hold, Vesper ---------- */
const C_FIRE = [1, .62, .25];
const mineMat = basic(0x9ffcf2, 1), mineHalo = basic(0x3fd6c8, .45, true);
function nearestFoe(x, z, skip, max = 1e9) { let b = null, bd = max; for (const e of ents) { if (e.dying || e.hidden || e === skip || e.st === 'intro') continue; const d = Math.hypot(e.a.x - x, e.a.z - z); if (d < bd) { bd = d; b = e; } } return b; }
// a strike swats hush out of the air and sends it back at whoever is nearest
function deflect(R, A) {
  let n = 0;
  for (const s of shots) {
    if (s.mine) continue; const d = Math.hypot(s.x - pa.x, s.z - pa.z); if (d > R + .6) continue;
    const an = Math.atan2(s.x - pa.x, s.z - pa.z); if (d > .7 && Math.abs(wrapA(an - pa.yaw)) > Math.min(3.2, A + .35)) continue;
    const sp = Math.max(6, Math.hypot(s.vx, s.vz) * 1.6), aim = nearestFoe(s.x, s.z), a2 = aim ? Math.atan2(aim.a.x - s.x, aim.a.z - s.z) : pa.yaw;
    s.vx = Math.sin(a2) * sp; s.vz = Math.cos(a2) * sp; s.mine = true; s.t = 2.2; s.dmg = Math.max(s.dmg, pl.dmg) * 1.6 * pl.ward; s.m.material = mineMat; s.h.material = mineHalo; n++;
  }
  if (n) { pa.play('parry', { react: true, snap: true }); pa.afterimage(.35); stamp(n > 1 ? `Turned back ×${n}` : 'Turned back'); S.crack(); hitstop = Math.max(hitstop, .05); starFx(pa.x + Math.sin(pa.yaw) * .8, 1.2, pa.z + Math.cos(pa.yaw) * .8, true, 0x9ffcf2); jUnlock('m_deflect'); lore('lo_deflect'); }
}
// burning ground: teal fire left by the Torch's slam, the Comet, Brand and Vesper's breath
// woken: when the glaze breaks, the person it held rises out of it for a moment, warm instead of white, and is gone
const lanternGeo = new THREE.CylinderGeometry(.17, .13, .36, 10, 1, true), lanternCore = new THREE.SphereGeometry(.07, 8, 6), lanternRim = new THREE.TorusGeometry(.13, .012, 4, 14).rotateX(Math.PI / 2);
const ghostBody = new THREE.CylinderGeometry(.13, .24, 1.05, 18, 6, true), ghostHead = new THREE.SphereGeometry(.15, 16, 12);
// a woken soul: warm light gathered at its edges and fading toward its feet, never a flat disc
function ghostMat() {
  const m = new THREE.ShaderMaterial({ uniforms: { uOp: { value: 0 }, uCol: { value: new THREE.Color(1, .72, .38) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN, vV; varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vY = w.y; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uOp; uniform vec3 uCol; varying vec3 vN, vV; varying float vY;
      void main(){ float f = 1. - abs(dot(normalize(vN), vV)); float a = (pow(f, 1.6) * .9 + .12) * smoothstep(.15, .9, vY) * uOp; gl_FragColor = vec4(uCol * a * 1.6 + vec3(a * a * .5), 1.); }` });
  Object.defineProperty(m, 'opacity', { get: () => m.uniforms.uOp.value, set: v => { if (m.uniforms) m.uniforms.uOp.value = v; } }); return m;
}
let ghosts = [];
function wakeGhost(x, z, big) {
  const g = new THREE.Group(), m = ghostMat(), b = new THREE.Mesh(ghostBody, m), h = new THREE.Mesh(ghostHead, m);
  b.position.y = .55; h.position.y = 1.25; g.add(b, h); if (big) g.scale.setScalar(1.35); g.position.set(x, 0, z); scene.add(g);
  ghosts.push({ g, m, t: 0 }); burst(x, 1, z, 10, [1, .85, .6], .8, 1.6, 1.1);
}
function ghostFrame(dt) {
  for (const o of ghosts) {
    o.t += dt; const k = o.t / 1.6; o.g.position.y = .2 + k * 1.3; o.m.opacity = Math.sin(Math.min(1, k) * Math.PI) * .42;
    o.g.scale.x = o.g.scale.z = (o.g.scale.y || 1) * (1 - k * .4); o.g.rotation.y += dt * .6;
    if (k >= 1) scene.remove(o.g);
  }
  ghosts = ghosts.filter(o => o.t < 1.6);
}
// the Honoured: Halcyon buries the ones who went quiet first under stones it keeps lit. Orsolo calls them up.
const stoneGeo = (() => { const h = new THREE.Shape(); h.moveTo(-.26, 0); h.lineTo(.26, 0); h.lineTo(.26, .72); h.absarc(0, .72, .26, 0, Math.PI, false); h.lineTo(-.26, 0);
  const g = new THREE.ExtrudeGeometry(h, { depth: .12, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 1, curveSegments: 10 }); g.translate(0, 0, -.06); return attrs(g, 7, [.55, .52, .6]); })();
const stoneMat = surfMat(envU(), [.55, .52, .6]), stoneLine = new THREE.PlaneGeometry(.05, .5), stoneLineH = new THREE.PlaneGeometry(.26, .05);
let stones = [];
function raiseStone(x, z) {
  const g = new THREE.Group(); g.position.set(x, -1.1, z); g.rotation.y = Math.atan2(pa.x - x, pa.z - z) + rnd(-.3, .3); g.rotation.z = rnd(-.08, .08); scene.add(g);
  g.add(new THREE.Mesh(stoneGeo, stoneMat)); const glow = basic(0xb27bff, .9, true);
  const v = new THREE.Mesh(stoneLine, glow); v.position.set(0, .62, .075); const hz = new THREE.Mesh(stoneLineH, glow); hz.position.set(0, .7, .075); g.add(v, hz);
  const pool = flat(discGeo, basic(0xa24cff, .25, true), x, z, .7); const st = { g, glow, pool, t: 0, out: 0 }; stones.push(st); return st;
}
function stonesFrame(dt) {
  for (const st of stones) {
    st.t += dt; st.g.position.y = Math.min(0, -1.1 + st.t * 1.6); const fl = .75 + Math.sin(time * 7 + st.g.position.x) * .15;
    if (st.out) { st.out += dt; st.glow.color.lerp(new THREE.Color(1, .8, .5), dt * 4); st.glow.opacity = Math.max(0, 1 - st.out); st.pool.material.opacity = Math.max(0, .25 - st.out * .3); st.g.position.y = -st.out * st.out * 1.4; if (st.out > 1.1) st.done = 1; }
    else { st.glow.opacity = fl; st.pool.material.opacity = .14 + fl * .12; if (Math.random() < dt * 3) burst(st.g.position.x, .9, st.g.position.z, 1, [.7, .48, 1], .2, .8, .8); }
  }
  stones = stones.filter(st => { if (st.done) { scene.remove(st.g); scene.remove(st.pool); } return !st.done; });
}
function crumbleStone(st) { if (!st || st.out) return; st.out = .01; shards(st.g.position.x, .6, st.g.position.z, 8, 2); burst(st.g.position.x, .7, st.g.position.z, 16, [1, .85, .6], 1.5, 2, .8); }
function clearStones() { stones.forEach(st => { scene.remove(st.g); scene.remove(st.pool); }); stones = []; }
function clearGhosts() { ghosts.forEach(o => scene.remove(o.g)); ghosts = []; }
// each district has its own air: market dust in the lamp light, hush mist on the Stair, rust off the bells,
// violet motes rising in the Halls, flakes of porcelain at the gate
const AIR = [null,
  { n: 6, c: [.85, .72, .5], vy: [.05, .25], life: [3, 5], y: [.3, 2.4] },
  { n: 7, c: [.55, .4, .85], vy: [-.35, -.1], life: [3, 4.5], y: [1.5, 3.2] },
  { n: 6, c: [.62, .36, .22], vy: [-.6, -.25], life: [2.5, 4], y: [2, 3.5] },
  { n: 8, c: [.6, .45, 1], vy: [.2, .5], life: [3, 5], y: [0, 1.2] },
  { n: 8, c: [.9, .9, .86], vy: [-.4, -.15], life: [3, 5], y: [2, 3.6] },
  { n: 9, c: [1, .55, .25], vy: [.3, .7], life: [2, 3.5], y: [.2, 1.6] },      // kiln sparks
  { n: 6, c: [.7, .5, 1], vy: [.05, .2], life: [3.5, 5], y: [.2, 1.2] },       // grave light
  { n: 7, c: [.85, .75, .45], vy: [-.3, -.1], life: [3, 5], y: [2, 3.4] },     // brass dust
  { n: 10, c: [.75, .55, 1], vy: [-.5, -.2], life: [3, 5], y: [2.4, 4] }];      // the hum, falling like snow
function airFrame(dt) {
  if (state !== 'play' || !run || parts.length > PMAX - 80) return;
  const A0 = AIR[dk()]; if (!A0 || Math.random() > dt * A0.n) return;
  parts.push({ x: pa.x + rnd(-9, 9), y: rnd(A0.y[0], A0.y[1]), z: pa.z + rnd(-8, 7), vx: rnd(-.15, .15), vz: rnd(-.15, .15), vy: rnd(A0.vy[0], A0.vy[1]), t: rnd(A0.life[0], A0.life[1]), c: A0.c, ember: 1, air: 1 });
}
let fires = [];
const fireMat = () => basic(0x3fd6c8, .32, true);
function firePatch(x, z, r, t = 2.6, dps = 6) { const m = flat(discGeo, fireMat(), x, z, r); fires.push({ x, z, r, t, t0: t, dps, m, tick: 0 }); }
function fireFrame(dt) {
  for (const f of fires) {
    f.t -= dt; f.tick -= dt; f.m.material.opacity = .32 * Math.min(1, f.t / .6) * (.8 + .2 * Math.sin(time * 18 + f.x));
    if (Math.random() < dt * 14 * f.r) parts.push({ x: f.x + rnd(-f.r, f.r) * .7, y: .1, z: f.z + rnd(-f.r, f.r) * .7, vx: 0, vz: 0, vy: rnd(1, 2.2), t: rnd(.4, .8), c: Math.random() < .5 ? C_TEAL : C_FIRE, ember: 1 });
    if (f.tick <= 0) { f.tick = .5; for (const e of ents) if (!e.dying && !e.hidden && e.st !== 'intro' && Math.hypot(e.a.x - f.x, e.a.z - f.z) < f.r + e.r * .5) { hurtEnemy(e, f.dps * .5, 0, 0, false, true); e.burn = Math.max(e.burn || 0, 1.5); e.burnD = Math.max(e.burnD || 0, 3); } }
  }
  fires = fires.filter(f => { if (f.t <= 0) { scene.remove(f.m); return false; } return true; });
}
function clearFires() { fires.forEach(f => scene.remove(f.m)); fires = []; }
function burnFrame(e, dt) {
  if (!(e.burn > 0) || e.dying) return; e.burn -= dt; e.burnTick = (e.burnTick || 0) - dt;
  if (Math.random() < dt * 10) parts.push({ x: e.a.x + rnd(-.2, .2), y: rnd(.6, 1.6), z: e.a.z + rnd(-.2, .2), vx: 0, vz: 0, vy: rnd(1, 2), t: .5, c: C_FIRE, ember: 1 });
  if (e.burnTick <= 0) { e.burnTick = .5; hurtEnemy(e, (e.burnD || 3) * .5, 0, 0, false, true); }
}

// Hollis's hold: the deeper Ode goes, the more the First Cantor has them. Porcelain climbs, the body slows,
// and every so often the wires pull Ode back the way they came. A dash tears free; a Flare loosens the hold.
const HOLD = [0, 0, .14, .3, .46, .62, .42, .5, .58, .7]; // breaking the gate loosens the hold a little; it tightens again all the way up
const WHISPER = ['Stay, Ode.', 'You were so peaceful here.', 'Be still.', 'Why do you keep leaving?', 'Put the torch down.', 'The fire is cold out there.', 'You belong to the note.', 'Come back to sleep.', 'Hollis is listening.', 'Nobody is waiting for you.'];
let tether = null;
function holdNow() { return run ? Math.max(0, (run.hold || 0) - (run.holdOff || 0)) : 0; }
function holdFrame(dt, playing) {
  const sp = spec(), base = Math.max(HOLD[dk()] || 0, pl.robe && sp.d ? .1 : 0) * (pl.robe ? 1.5 : 1);
  const goal = base > 0 ? Math.min(.95, base + (time - run.roomT0) * .004 * (pl.robe ? 1.5 : 1)) : 0;
  run.hold = (run.hold || 0) + (goal - (run.hold || 0)) * Math.min(1, dt * .6); run.holdOff = Math.max(0, (run.holdOff || 0) - dt * .012);
  const H = holdNow();
  if (playing && H > .12 && !pl.pull && !talk && winT <= 0) { run.pullT = (run.pullT == null ? 6 : run.pullT) - dt * (.5 + H); if (run.pullT <= 0) startPull(H); }
  if (pl.pull) {
    const p = pl.pull; p.t -= dt; pa.seize = Math.max(pa.seize, .8); pa.vx = pa.vx * .2 + p.dx * p.sp; pa.vz = pa.vz * .2 + p.dz * p.sp;
    if (!tether) { tether = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xa24cff, transparent: true, opacity: .8 })); scene.add(tether); }
    const P = tether.geometry.attributes.position; P.setXYZ(0, pa.x, 1.3, pa.z); P.setXYZ(1, pa.x + p.dx * 9, 7, pa.z + p.dz * 9); P.needsUpdate = true; tether.visible = true;
    if (Math.random() < dt * 30) burst(pa.x, 1.2, pa.z, 1, C_RED, .6, .4, .3);
    if (p.t <= 0) endPull(false);
  } else if (tether) tether.visible = false;
  $('holdB').classList.toggle('hidden', !(H > .02 && playing)); $('holdB').querySelector('u').style.width = (H * 100).toFixed(1) + '%';
}
function startPull(H) {
  run.pullT = rnd(8, 12); const back = Math.atan2(0 - pa.x, HN - pa.z); // back toward the way in, away from the doors
  pl.pull = { t: .6 + H * .9, sp: 2.5 + H * 4, dx: Math.sin(back), dz: Math.cos(back) };
  texts.push({ x: pa.x, y: 2.9, z: pa.z, t: 1.8, s: `"${WHISPER[ri(WHISPER.length)]}"`, c: '#c9a8ff', big: false });
  S.windup('b', .5); rum(260, .5, .2); addShake(.08); lore('lo_hold'); hint('pull');
}
function endPull(torn) { pl.pull = null; if (tether) tether.visible = false; if (torn) { bark('torn', .5); pa.play('wrench', { snap: true }); pa.afterimage(.4); stamp('Torn free'); run.holdOff = Math.min(.5, (run.holdOff || 0) + .05); burst(pa.x, 1.1, pa.z, 24, C_TEAL, 3, 2, .5); S.crack(); hitstop = .05; } }

// Vesper: the dragon that carried Ode out the first time. Fight hard enough and it comes back for a while.
let vesper = null;
const vesGeo = { seg: new THREE.SphereGeometry(1, 10, 8), head: new THREE.ConeGeometry(.22, .7, 6), horn: new THREE.ConeGeometry(.05, .35, 4), eye: new THREE.SphereGeometry(.05, 6, 5), fin: new THREE.ConeGeometry(.3, .9, 4), whisk: new THREE.CylinderGeometry(.006, .014, .5, 4) };
function wingGeo() { const g = new THREE.BufferGeometry(), v = new Float32Array([0, 0, .25, 0, 0, -.35, 2.4, .2, -.1, 0, 0, -.35, 2.4, .2, -.1, 1.6, -.05, -.7]); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.computeVertexNormals(); return g; }
function vesperMesh(scale = 1) {
  const g = new THREE.Group(), body = basic(0x0f3134, 1), glow = basic(0x3fd6c8, .85, true), wingM = new THREE.MeshBasicMaterial({ color: 0x174a4c, side: THREE.DoubleSide, transparent: true, opacity: .92 }), segs = [];
  for (let i = 0; i < 10; i++) { const r = (.34 - i * .025) * scale, m = new THREE.Mesh(vesGeo.seg, i % 3 === 1 ? glow : body); m.scale.setScalar(r); g.add(m); segs.push(m); }
  const head = new THREE.Group(); g.add(head); const hm = new THREE.Mesh(vesGeo.head, body); hm.rotation.x = Math.PI / 2; hm.scale.setScalar(scale); head.add(hm);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(vesGeo.horn, glow); h.position.set(s * .12 * scale, .16 * scale, -.15 * scale); h.rotation.x = -.9; h.scale.setScalar(scale); head.add(h); const e = new THREE.Mesh(vesGeo.eye, glow); e.position.set(s * .1 * scale, .07 * scale, .1 * scale); head.add(e); }
  // a fin on every segment of the back, brighter toward the head, two long whiskers and a fork at the tail
  segs.forEach((m, i) => { if (i > 8) return; const f = new THREE.Mesh(vesGeo.fin, i % 3 === 1 ? body : glow); f.position.set(0, .95, -.1); f.rotation.x = -.5; f.scale.set(.35, 1 - i * .06, 1); m.add(f); });
  for (const sd of [-1, 1]) { const w = new THREE.Mesh(vesGeo.whisk, glow); w.position.set(sd * .1 * scale, -.02 * scale, .32 * scale); w.rotation.set(1.2, 0, -sd * .5); w.scale.setScalar(scale); head.add(w); }
  { const last = segs[segs.length - 1]; for (const sd of [-1, 1]) { const f = new THREE.Mesh(vesGeo.fin, glow); f.position.set(sd * .7, 0, -1.1); f.rotation.set(-1.57, 0, sd * .6); f.scale.set(.5, 1.6, 1); last.add(f); } }
  const wl = new THREE.Mesh(wingGeo(), wingM), wr = new THREE.Mesh(wingGeo(), wingM); wr.scale.x = -1; wl.scale.multiplyScalar(scale); wr.scale.set(-scale, scale, scale); g.add(wl, wr);
  return { g, segs, head, wl, wr };
}
function callVesper() {
  if (state !== 'play' || paused || talk || vesper || pl.vg < 1 || winT > 0) return;
  pl.vg = 0; const v = vesperMesh(); scene.add(v.g);
  Object.assign(v, { t: pl.vdur, x: pa.x - 6, y: 9, z: pa.z - 14, ang: 0, atk: .8, dive: null, breath: 0, hist: [] });
  vesper = v; pa.play('call', { react: true }); stamp('Vesper'); showBanner('', 'Teal fire over Halcyon. Vesper heard you.'); A.tone(65, 1.2, 'sawtooth', .1, -25); A.tone(98, .9, 'square', .05, -40, .1); addShake(.25); rum(500, .8, .8);
  lore('lo_vesper'); jUnlock('vesper'); if (!save.vesperSeen) { save.vesperSeen = true; save.proj.vesper = true; store(); if (vesPerch) vesPerch.g.visible = true; }
  if (pl.pull) endPull(true);
}
function vesperFrame(dt) {
  const v = vesper; if (!v) return; v.t -= dt;
  let tx, ty, tz;
  if (v.t <= 0 || state !== 'play') { tx = v.x + 4; ty = 11; tz = -HN - 24; if (v.z < -HN - 18) { scene.remove(v.g); vesper = null; return; } }
  else if (v.dive && !v.dive.dying) {
    const e = v.dive; tx = e.a.x - Math.sin(v.head.rotation.y) * 1.5; tz = e.a.z - Math.cos(v.head.rotation.y) * 1.5; ty = 2.6;
    if (Math.hypot(v.x - e.a.x, v.z - e.a.z) < 3.4 && v.breath <= 0) {
      v.breath = .55; const hx = e.a.x, hz = e.a.z; A.tone(80, .5, 'sawtooth', .07, -30); S.slam();
      for (const o of ents) if (!o.dying && !o.hidden && o.st !== 'intro' && Math.hypot(o.a.x - hx, o.a.z - hz) < 2.1) { const an = Math.atan2(o.a.x - v.x, o.a.z - v.z); hurtEnemy(o, 20 * (1 + .1 * run.room) * pl.vdmg, Math.sin(an) * 5, Math.cos(an) * 5, true, false, true); o.burn = 3; o.burnD = 5 * pl.vdmg; }
      if (pl.vburn) firePatch(hx, hz, 1.6, 3, 8 * pl.vdmg); addShake(.12); burst(hx, .3, hz, 30, C_TEAL, 4, 2, .6); burst(hx, .3, hz, 20, C_FIRE, 3, 3, .6);
    }
    if (v.breath > 0) { v.breath -= dt; for (let i = 0; i < 4; i++) { const k = Math.random(); parts.push({ x: v.x + (e.a.x - v.x) * k, y: v.y + (1 - v.y) * k, z: v.z + (e.a.z - v.z) * k, vx: rnd(-1, 1), vz: rnd(-1, 1), vy: rnd(0, 1.5), t: .45, c: Math.random() < .6 ? C_TEAL : C_FIRE, ember: 1 }); } if (v.breath <= 0) { v.dive = null; v.atk = 1.4; } }
  } else {
    v.dive = null; v.ang += dt * 1.4; tx = pa.x + Math.cos(v.ang) * 4.2; tz = pa.z + Math.sin(v.ang) * 4.2; ty = 4.2;
    v.atk -= dt; if (v.atk <= 0) { v.dive = nearestFoe(pa.x, pa.z, null, 14); v.atk = .6; }
  }
  const k = Math.min(1, dt * 2.6), ox = v.x, oz = v.z; v.x += (tx - v.x) * k; v.y += (ty - v.y) * k; v.z += (tz - v.z) * k;
  const hd = Math.atan2(v.x - ox, v.z - oz); if (Math.hypot(v.x - ox, v.z - oz) > 1e-3) v.head.rotation.y += wrapA(hd - v.head.rotation.y) * Math.min(1, dt * 8);
  v.head.position.set(v.x, v.y, v.z); v.hist.unshift([v.x, v.y, v.z]); if (v.hist.length > 40) v.hist.pop();
  v.segs.forEach((s, i) => { const h = v.hist[Math.min(v.hist.length - 1, 1 + i * 3)]; s.position.set(h[0], h[1] + Math.sin(time * 6 - i * .6) * .08, h[2]); });
  const b = v.segs[2].position, fl = Math.sin(time * 9) * .7; for (const [w, s] of [[v.wl, 1], [v.wr, -1]]) { w.position.copy(b); w.rotation.set(0, v.head.rotation.y + Math.PI / 2 * 0, s * fl); }
}
function clearVesper() { if (vesper) { scene.remove(vesper.g); vesper = null; } }

// the newer Stilled: Glazers lob porcelain from a distance, Penitents run and throw themselves at Ode
function glazerAI(e, dt, d, ax, az) {
  const a = e.a; let vx = 0, vz = 0;
  if (e.hopT > 0) { e.hopT -= dt; return [e.hx * 7.5, e.hz * 7.5]; } // it never throws twice from the same place
  if (e.st === 'chase') {
    if (d < 3.6) { vx = -ax * e.spd; vz = -az * e.spd; } else if (d > 7) { vx = ax * e.spd; vz = az * e.spd; } else { vx = -az * e.strafe * e.spd * .5; vz = ax * e.strafe * e.spd * .5; }
    if (Math.abs(a.x) > HN - 1.2 || Math.abs(a.z) > HN - 1.2) e.strafe *= -1;
    if (e.cd <= 0 && d < 10 && canAtk(e)) { e.st = 'wind'; e.stT = .75; a.play('lob', { speed: 1.07 }); S.windup('v', .7); }
  } else if (e.st === 'wind') {
    faceTo(a, pa.x, pa.z, dt, 8); a.seize = Math.min(.5, a.seize + dt * 2); if (!e.tm) e.tm = lungeMark(scene, 5, .9); lungeMarkSet(e.tm, a.x, a.z, ax, az, 1 - Math.max(0, e.stT) / .75); // the spread of the throw, drawn wide
    if (e.stT <= 0) { dropTm(e); const an = Math.atan2(pa.x - a.x, pa.z - a.z); for (const o of [0, -.18, .18]) { fireShot(a.x, a.z, an + o, 4.2, e.dmg, 'a Glazer'); shots[shots.length - 1].glaze = 1; } e.st = 'chase'; e.cd = 2.8 + Math.random(); S.shot(); e.hopT = .3; e.hx = -az * e.strafe * .85 - ax * .5; e.hz = ax * e.strafe * .85 - az * .5; a.play('hop', { snap: true }); burst(a.x, .05, a.z, 6, C_DUST, 2, .6, .4); }
  }
  if (e.st !== 'wind') a.seize = Math.max(0, a.seize - dt * 2);
  return [vx, vz];
}
// Snuffers: the lamp-killers. They keep back, hold a thread to one other Stilled to shield it, and smother the ground under Ode in heavy smoke
let smokes = [], snufM = null;
function snufferAI(e, dt, d, ax, az) {
  const a = e.a; let vx = 0, vz = 0;
  // the thread: to the nearest other living Stilled that isn't a Cantor or a Snuffer
  e.tT = (e.tT || 0) - dt;
  if (e.tT <= 0 || !e.tie || e.tie.dying || !ents.includes(e.tie)) { e.tT = 2; let best = null, bd = 7; for (const o of ents) { if (o === e || o.dying || o.cant || o.t === 'n' || o.t === 'w' || o.ward > 0 && o.wardBy !== e) continue; const k = dist(o.a, a); if (k < bd) { bd = k; best = o; } } e.tie = best; }
  if (e.tie) { e.tie.ward = .25; e.tie.wardBy = e; if (!e.tl) { e.tl = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xb08aff, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false })); e.tl.frustumCulled = false; scene.add(e.tl); }
    const P = e.tl.geometry.attributes.position, w = Math.sin(time * 9) * .06; P.setXYZ(0, a.x + Math.cos(a.yaw) * .42 + Math.sin(a.yaw) * .12, 2.42, a.z - Math.sin(a.yaw) * .42 + Math.cos(a.yaw) * .12); P.setXYZ(1, e.tie.a.x, 1.3 + w, e.tie.a.z); P.needsUpdate = true; e.tl.visible = true; e.tl.material.opacity = .7 + .3 * Math.sin(time * 6); }
  else if (e.tl) e.tl.visible = false;
  if (e.st === 'chase') {
    if (d < 4) { vx = -ax * e.spd; vz = -az * e.spd; } else if (d > 7.5) { vx = ax * e.spd; vz = az * e.spd; } else { vx = -az * e.strafe * e.spd * .45; vz = ax * e.strafe * e.spd * .45; }
    if (Math.abs(a.x) > HN - 1.2 || Math.abs(a.z) > HN - 1.2) e.strafe *= -1;
    if (e.cd <= 0 && d < 10 && canAtk(e)) { e.st = 'wind'; e.stT = 1; e.sx = pa.x + pa.vx * .5; e.sz = pa.z + pa.vz * .5; a.play('lob', { speed: .8 }); S.windup('v', 1); e.tm = snuffMark(scene, e.sx, e.sz, 1.7); }
  } else if (e.st === 'wind') {
    faceTo(a, e.sx, e.sz, dt, 8); a.seize = Math.min(.4, a.seize + dt * 1.5); if (e.tm) e.tm.material.opacity = .12 + (1 - e.stT) * .3;
    if (e.stT <= 0) { dropTm(e); addSmoke(e.sx, e.sz, e.dmg); e.st = 'chase'; e.cd = 4.2 + Math.random() * 1.5; }
  }
  if (e.st !== 'wind') a.seize = Math.max(0, a.seize - dt * 2);
  return [vx, vz];
}
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
function addSmoke(x, z, dmg) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const puffs = [];
  for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x4a4258, transparent: true, opacity: 0, depthWrite: false })); const a = i / 9 * 6.283, r = i ? rnd(.4, 1.2) : 0; sp.position.set(Math.cos(a) * r, rnd(.3, 1.1), Math.sin(a) * r); sp.scale.setScalar(rnd(1.2, 1.8)); g.add(sp); puffs.push(sp); }
  smokes.push({ x, z, r: 1.7, t: 3.4, g, puffs, dmg, tick: 0 }); S.layer('glaze');
}
function smokeFrame(dt) {
  let inS = false;
  for (const s of smokes) {
    s.t -= dt; const life = Math.min(1, (3.4 - s.t) * 4, s.t * 1.5);
    s.puffs.forEach((p, i) => { p.material.opacity = .55 * life; p.position.y += dt * .12; p.material.rotation += dt * (i % 2 ? .3 : -.3); });
    if (s.t > 0 && life > .5 && Math.hypot(pa.x - s.x, pa.z - s.z) < s.r && pa.dashT <= 0) { inS = true; s.tick -= dt; if (s.tick <= 0) { s.tick = .6; hurtPlayer(Math.max(2, Math.round(s.dmg * .6)), 'a Snuffer\'s smoke', true); } }
  }
  smokes = smokes.filter(s => { if (s.t <= 0) { scene.remove(s.g); return false; } return true; });
  if (pl) pl.smoke = inS;
}
function clearSmoke() { smokes.forEach(s => scene.remove(s.g)); smokes = []; if (pl) pl.smoke = false; }
function penitentAI(e, dt, d, ax, az) {
  const a = e.a; let vx = 0, vz = 0;
  if (e.st === 'chase') { vx = ax * e.spd; vz = az * e.spd; if (d > 2.4) { const w = Math.sin(time * 7 + (e.kph ?? (e.kph = rnd(0, 6)))) * .75; vx += -az * w * e.spd; vz += ax * w * e.spd; } // it comes on its knees, side to side, never straight
    if (d < 4.8 && d > 1.4 && e.cd <= 0 && canAtk(e)) { e.st = 'wind'; e.stT = .42; e.ldx = ax; e.ldz = az; S.windup('f', .4); a.play('rise', { speed: 1.6 }); e.tm = lungeMark(scene); lungeMarkSet(e.tm, a.x, a.z, ax, az, 0); } else if (d <= 1.4 && e.cd <= 0 && canAtk(e)) { e.st = 'wind'; e.stT = .3; e.ldx = ax; e.ldz = az; } }
  else if (e.st === 'wind') { faceTo(a, pa.x, pa.z, dt, 12); e.ldx = ax; e.ldz = az; a.seize = Math.min(.7, a.seize + dt * 3); if (e.tm) lungeMarkSet(e.tm, a.x, a.z, ax, az, 1 - Math.max(0, e.stT) / .42); if (e.stT <= 0) { e.st = 'lunge'; e.stT = .36; e.hitP = 0; a.play('chop', { speed: 1.5 }); } }
  else if (e.st === 'lunge') { vx = e.ldx * 10; vz = e.ldz * 10; if (Math.random() < .6) burst(a.x, .1, a.z, 1, C_DUST, 1, .5, .3); if (!e.hitP && d < .95) { e.hitP = 1; if (!pl.cling && pl.inv <= 0 && pa.dashT <= 0 && Math.random() < .5) startCling(e); else hurtPlayer(e.dmg, 'a Penitent'); } if (e.stT <= 0) { e.st = 'rec'; e.stT = .75; e.cd = 2 + Math.random(); if (!e.hitP) { a.slots = []; a.play('stagger', { snap: true, speed: 1.15 }); burst(a.x, .05, a.z, 8, C_DUST, 2.5, .6, .4); } } }
  else if (e.st === 'cling') { e.clT += dt; e.clAll += dt; if (e.clT > .8) { e.clT = 0; hurtPlayer(4, 'a Penitent', true); a.seize = .9; } if (e.clAll > 6) throwOff(true); return [0, 0]; }
  else if (e.st === 'rec' && e.stT <= 0) e.st = 'chase';
  if (e.st !== 'wind') a.seize = Math.max(0, a.seize - dt * 2);
  return [vx, vz];
}
// a Penitent that reaches Ode sometimes doesn't let go: it hangs off their back, heavy, whispering. Strike or dash
// three times to shake it, or Flare to burn it off. It slows Ode and bleeds a little HP while it holds on.
function startCling(e) {
  pl.cling = e; pl.shake = 0; e.st = 'cling'; e.clT = 0; e.clAll = 0; e.a.slots = []; e.a.play('cling', { snap: true });
  texts.push({ x: pa.x, y: 2.8, z: pa.z, t: 1.4, s: '"Stay. Stay with us."', c: '#c9a8ff', big: false }); S.windup('f', .3); rum(200, .5, .3); addShake(.1); hint('cling');
}
function clingFix() { // keep the Penitent on Ode's back, whatever the crowd does
  const e = pl && pl.cling; if (!e) return; if (e.dying || !ents.includes(e) || e.st !== 'cling') { pl.cling = null; return; }
  const a = e.a; a.x = pa.x - Math.sin(pa.yaw) * .38; a.z = pa.z - Math.cos(pa.yaw) * .38; a.yaw = pa.yaw; a.group.position.set(a.x, .12, a.z); a.group.rotation.y = a.yaw;
}
function shakeCling() {
  pl.shake++; pa.play('shrug', { snap: true }); burst(pa.x, 1.2, pa.z, 8, C_INK, 2, 1.5, .4); S.hit(false, false); addShake(.06);
  texts.push({ x: pa.x, y: 2.5, z: pa.z, t: .6, s: '×'.repeat(pl.shake), c: '#e6e0c8', big: true }); if (pl.shake >= 3) throwOff();
}
function throwOff(letGo) {
  const e = pl.cling; if (!e) return; pl.cling = null; const a = e.a;
  e.st = 'rec'; e.stT = 1.7; e.cd = 2.5; e.stun = 1.6; a.yaw = pa.yaw; a.slots = []; a.play('knock', { snap: true }); e.kx = -Math.sin(pa.yaw) * 7; e.kz = -Math.cos(pa.yaw) * 7;
  if (!letGo) { texts.push({ x: a.x, y: 2.6, z: a.z, t: 1, s: 'SHAKEN OFF', c: '#e6e0c8', big: true }); hurtEnemy(e, pl.dmg * .8, 0, 0, false, true); punch(a.x, a.z, .35); pa.afterimage(.35); S.crack(); }
}

// the camp's people, met inside Halcyon: they wait in a cleared room, talk, and give one of their own gifts
const MEETERS = ['calder', 'pell', 'sable', 'kesh'];
function spawnMeet(x, z) {
  // someone with a chapter of their story still to tell comes first; otherwise anyone
  const can = MEETERS.filter(w => w !== 'sable' || BUILT.sable), fresh = can.filter(w => hasNew('meet_' + w, tctx(), save.seen)), pool = fresh.length ? fresh : can, who = pool[ri(pool.length)];
  let a; if (who === 'kesh') { a = keshMesh(); a.g.position.set(x, 0, z); scene.add(a.g); a.x = x; a.z = z; }
  else { a = spawnActor(who === 'pell' ? 'static' : who); a.x = x; a.z = z; a.yaw = Math.atan2(pa.x - x, pa.z - z); a.group.position.set(x, 0, z); }
  run.meet = { who, a, x, z, done: false }; burst(x, .5, z, 30, C_YEL, 2.5, 3, .7);
  showBanner('', `${GIVERS[who][0]} is here. ${who === 'kesh' ? 'It found you.' : 'They came in after you.'}`);
}
function meetFrame(dt) {
  const m = run && run.meet; if (!m) return;
  if (m.who === 'kesh') keshAnim(m.a, dt, m.done ? null : pa); else { m.a.vx = m.a.vz = 0; faceTo(m.a, pa.x, pa.z, dt, 4); m.a.update(dt, time); m.a.group.position.set(m.a.x, 0, m.a.z); }
  if (!m.done && state === 'play' && !talk && !paused && Math.hypot(pa.x - m.x, pa.z - m.z) < 1.8) { m.done = true; startTalk('meet_' + m.who, () => offerBoons(m.who)); if (talk) talk.actor = m.who === 'kesh' ? null : m.a; }
}
function clearMeet() { const m = run && run.meet; if (!m) return; if (m.who === 'kesh') scene.remove(m.a.g); else removeActor(m.a); run.meet = null; }

// Kesh: a small creature of the salt with antlers like frost. It doesn't talk, exactly.
function keshMesh() {
  const g = new THREE.Group(), fur = basic(0x8a8f8c, 1), dark = basic(0x2a2d2c, 1), salt = basic(0xdff7f3, 1), glow = basic(0x9ffcf2, .9, true);
  const body = new THREE.Mesh(new THREE.SphereGeometry(.32, 12, 10), fur); body.scale.set(1, .85, 1.25); body.position.y = .45; g.add(body);
  const head = new THREE.Group(); head.position.set(0, .72, .32); g.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), fur)); const sn = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), dark); sn.position.set(0, -.04, .17); head.add(sn);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 5), glow); e.position.set(s * .09, .05, .14); head.add(e);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(.05, .14, 5), fur); ear.position.set(s * .15, .1, -.02); ear.rotation.z = -s * 1.1; head.add(ear);
    const ant = new THREE.Group(); ant.position.set(s * .08, .16, -.04); ant.rotation.z = -s * .35; head.add(ant);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.015, .025, .34, 5), salt); st.position.y = .17; ant.add(st);
    for (const [y, a, l] of [[.12, .8, .16], [.22, -.7, .14], [.3, .6, .12]]) { const t = new THREE.Mesh(new THREE.ConeGeometry(.012, l, 4), salt); t.position.set(Math.sin(a) * l / 2, y + Math.cos(a) * l / 2, 0); t.rotation.z = -a; ant.add(t); }
    for (const sz of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.04, .035, .3, 5), dark); leg.position.set(s * .16, .15, sz * .22); g.add(leg); }
  }
  const tail = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 5), fur); tail.position.set(0, .55, -.4); g.add(tail);
  // the rest of Kesh: a pale ruff of wool at the neck, a dark saddle down the back, a light belly, hooves, a white blaze, and crystal growing at every antler tip
  const pale = basic(0xc9cfca, 1), deep = basic(0x5c615f, 1), hoof = basic(0x121413, 1), tips = [], ears = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, t = new THREE.Mesh(new THREE.SphereGeometry(.085, 6, 5), pale); t.position.set(Math.cos(a) * .17, .62 + Math.sin(a) * .13, .2 + Math.sin(a * 2) * .02); g.add(t); }
  const sad = new THREE.Mesh(new THREE.SphereGeometry(.27, 10, 8), deep); sad.scale.set(.75, .5, 1.2); sad.position.set(0, .6, -.05); g.add(sad);
  const bel = new THREE.Mesh(new THREE.SphereGeometry(.26, 10, 8), pale); bel.scale.set(.85, .5, 1.1); bel.position.set(0, .3, .02); g.add(bel);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .06, 6), hoof); h.position.set(sx * .16, .03, sz * .22); g.add(h); }
  const blaze = new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 5), pale); blaze.scale.set(.6, 1.3, .6); blaze.position.set(0, .07, .16); head.add(blaze);
  const tuft = new THREE.Mesh(new THREE.ConeGeometry(.06, .16, 5), pale); tuft.position.set(0, .62, -.47); tuft.rotation.x = -1.1; g.add(tuft);
  head.traverse(o => { if (o.isMesh && o.geometry.type === 'ConeGeometry') { const hgt = o.geometry.parameters.height; if (o.material === salt && hgt < .2) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(.022), glow.clone()); c.position.y = hgt / 2; o.add(c); tips.push(c); } if (o.material === fur) ears.push(o); } });
  return { g, head, tail, body, tips, ears, tuft, t: Math.random() * 9, x: 0, z: 0 };
}
function keshAnim(k, dt, look) {
  k.t += dt; k.body.position.y = .45 + Math.abs(Math.sin(k.t * 3)) * .03; k.tail.position.x = Math.sin(k.t * 7) * .06;
  if (k.tips) { k.tips.forEach((c, i) => { c.material.opacity = .55 + .4 * Math.sin(k.t * 2.2 + i * 1.3); c.rotation.y += dt * 1.5; }); const tw = Math.max(0, Math.sin(k.t * .9 + 1) - .93) * 14; k.ears.forEach((e, i) => { e.rotation.x = Math.sin(k.t * 31) * tw * .5 * (i ? 1 : .6); });
    k.head.rotation.z = Math.sin(k.t * .5) * .12; k.head.rotation.x = Math.max(0, Math.sin(k.t * .33) - .8) * 1.2; if (k.tuft) k.tuft.position.x = Math.sin(k.t * 7) * .06; } // the tips breathe light, an ear flicks, the head tips and now and then dips to graze
  if (look) { const want = Math.atan2(look.x - k.x, look.z - k.z); k.g.rotation.y += wrapA(want - k.g.rotation.y) * Math.min(1, dt * 3); }
  k.head.rotation.z = Math.sin(k.t * 1.3) * .15; k.head.rotation.x = Math.sin(k.t * .7) * .1;
}

/* ---------- collision ---------- */
const solidAt = (x, z, r) => room.pillars.some(p => Math.hypot(p.x - x, p.z - z) < p.r + r) || room.boxes.some(b => Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r);
function collide(o, r, isPl) {
  const dz = isPl && door && DOORS.some(d => !d.shut && Math.abs(o.x - d.x) < .9);
  o.x = clamp(o.x, -HN + r + .05, HN - r - .05); o.z = clamp(o.z, dz ? -HN - 1.2 : -HN + r + .05, HN - r - .05);
  if (room && !(isPl && pa.dashT > 0)) pushOut(room, o, r, dz); else if (room && (room.plan || room.planBoxes)) pushOut({ pillars: [], boxes: room.planBoxes || [], plan: room.plan }, o, r, dz); // a dash goes through props, never through walls
}
function addRing(x, z, r, sp, max, dmg, yel, src, all) {
  // Ode's own rings stay Static teal. Everything else is drawn as the sound it is: a bell's ripple, lantern flame, grit off a slam, or the Cantors' hum
  const kind = yel ? null : src === 'a tolling bell' ? 'bell' : src === 'Cantor Mereth' ? 'lamp' : src === 'Cantor Corra' ? 'dust' : !dmg ? 'dust' : boss && boss.t === 'e' ? 'bell' : boss && boss.t === 'm' ? 'lamp' : 'hum';
  const m = kind ? soundRing(scene, kind, x, z) : flat(ringGeo, basic(0x3fd6c8, .9, true), x, z, Math.max(.01, r)); rings.push({ x, z, r, sp, max, dmg, yel, m, hit: 0, src, all, hitE: new Set() });
}
function fireShot(x, z, a, sp, dmg, src = 'a Lantern Moth') {
  const { m, h, core, fx } = shotModel(scene, src, x, z, a); // each thrower throws its own thing: see fx.js
  shots.push({ x, z, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, t: 4, dmg, m, h, core, fx, src });
}

/* ---------- hazards ---------- */
function hazards(dt) {
  smokeFrame(dt); bossFxFrame(dt);
  // hush pools: they drink sound. Slow, glaze, and drain whoever stands in them
  let inPool = false;
  // once the fight is over the hush drains out of them: the black pools fade and shrink, and stop being a hazard
  if (!room.calm && state === 'play' && room.pools.length && (door || (waveI >= waves.length && !ents.some(e => !e.dying) && !tele.length))) room.calm = 1;
  if (room.calm && room.pools.length) { room.calm += dt; const k = Math.max(0, 1 - (room.calm - 1) / 1.6);
    for (const p of room.pools) { p.m.material.opacity = .85 * k; p.rim.material.opacity = .4 * k; const sc = p.r * (.4 + .6 * k); p.m.scale.set(sc, sc, sc); p.rim.scale.set(sc, sc, sc); }
    if (k <= 0) { for (const p of room.pools) { p.m.visible = p.rim.visible = false; } room.pools = []; } }
  else for (const p of room.pools) { p.rim.material.opacity = .3 + .25 * Math.sin(time * 3 + p.x); if (Math.hypot(pa.x - p.x, pa.z - p.z) < p.r - .12) inPool = true; }
  pl.inPool = inPool && pa.dashT <= 0;
  if (pl.inPool) {
    pl.hush = (pl.hush || 0) + dt; pa.seize = Math.max(pa.seize, Math.min(.45, pl.hush)); if (Math.random() < dt * 20) burst(pa.x, .05, pa.z, 1, C_RED, .4, 1.2, .5);
    if (pl.hush > .45) { pl.hushT = (pl.hushT || 0) - dt; if (pl.hushT <= 0) { pl.hushT = .5; hurtPlayer(3, 'a hush pool', true); } }
  } else { pl.hush = 0; pl.hushT = 0; }
  // bells: telegraph, then toll a ring that hurts everyone, Stilled included
  const live0 = !door && clearT === -1 && (waveI > 0 || ents.length);
  const wk = Math.max(0, waveI - 1); if (live0 && wk > (room.wake || 0)) { room.wake = wk; let n = 0;
    for (const h of [...room.bells, ...room.vents, ...room.ears, ...room.graves]) if (h.lv === wk) { n++; burst(h.x, 1.2, h.z, 22, [.7, .48, 1], 1.8, 2.5, .8); }
    if (n) { S.tollWarn(.6); texts.push({ x: pa.x, y: 2.6, z: pa.z, t: 1.4, s: 'The room stirs', c: '#c9a8ff' }); } }
  const on = h => live0 && (h.lv || 0) <= (room.wake || 0);
  for (const b of room.bells) {
    const live = on(b);
    if (live) { if (b.t > 1.1 && b.t - dt <= 1.1) S.tollWarn(1.1); b.t -= dt; } const w = live && b.t < 1.1 ? 1 - b.t / 1.1 : 0;
    b.piv.rotation.z = Math.sin(time * 14) * .28 * w + Math.sin(time * 1.3 + b.x) * .03;
    b.tel.material.opacity = w * (.3 + .35 * Math.sin(time * 20) ** 2);
    if (live && b.t <= 0) {
      b.t = b.per; addRing(b.x, b.z, .5, 7, b.r, 12 * (1 + (run.room - 1) * .16), false, 'a tolling bell', 22); addShake(.12);
      S.toll(); rum(260, .6 * Math.max(.3, 1 - Math.hypot(pa.x - b.x, pa.z - b.z) / 9), .3); burst(b.x, 2, b.z, 14, C_DUST, 2, 1, .6);
    }
  }
  const sc = 1 + (run.room - 1) * .16;
  // hush vents: the grate glows, then breathes out a cloud of the Cantors' quiet. Stilled caught in it crack too
  for (const v of room.vents) {
    const live = on(v);
    if (live) { if (v.t > .9 && v.t - dt <= .9) S.windup('b', .9); v.t -= dt; }
    const w = live && v.t < .9 ? 1 - v.t / .9 : 0; v.puff = Math.max(0, v.puff - dt * 1.6);
    v.glow.material.opacity = v.puff > 0 ? v.puff * .75 : w * (.2 + .35 * Math.sin(time * 24) ** 2); v.glow.scale.setScalar(v.r * (v.puff > 0 ? 1 : .55 + w * .45));
    if (v.puff > .5 && Math.random() < dt * 40) burst(v.x + rnd(-.7, .7), .3, v.z + rnd(-.7, .7), 2, C_RED, .6, 3, .9);
    if (live && v.t <= 0) {
      v.t = v.per; v.puff = 1; S.hiss(); burst(v.x, .2, v.z, 30, C_RED, 2.2, 4, .8); hint('vent');
      if (Math.hypot(pa.x - v.x, pa.z - v.z) < v.r && pa.dashT <= 0) { hurtPlayer(10 * sc, 'a hush vent'); pa.seize = Math.max(pa.seize, .6); }
      for (const e of ents) if (!e.dying && e.st !== 'intro' && !e.cant && Math.hypot(e.a.x - v.x, e.a.z - v.z) < v.r) { hurtEnemy(e, 22, 0, 0); e.stun = Math.max(e.stun, .8); }
    }
  }
  // the Stair is open to the sky, and glaze falls from it: a pale circle, then a shatter
  if (room.drip && live0) {
    room.dripT = (room.dripT == null ? 1.5 : room.dripT) - dt * (1 + .35 * (room.wake || 0));
    if (room.dripT <= 0) {
      room.dripT = room.drip.rate * rnd(.7, 1.3); const near = Math.random() < .55;
      const x = clamp(near ? pa.x + rnd(-2.2, 2.2) : rnd(-HN + 1, HN - 1), -HN + .8, HN - .8), z = clamp(near ? pa.z + rnd(-2.2, 2.2) : rnd(-HN + 1, HN - 1), -HN + .8, HN - .8);
      const m = flat(ringGeo, basic(0xe6e0c8, .0), x, z, .85), blob = mesh(dripGeo, dripMat, x, 9, z, scene, 2); blob.scale.set(1.6, 2.4, 1.6);
      drips.push({ x, z, t: 1.15, m, blob }); S.drip();
    }
  }
  for (const d of drips) {
    d.t -= dt; const u = 1 - d.t / 1.15; d.m.material.opacity = .25 + u * .55; d.m.scale.setScalar(.85 * (1.25 - u * .25)); d.blob.position.y = Math.max(.2, 9 * (1 - u * u));
    if (d.t <= 0) {
      S.shatter(); burst(d.x, .2, d.z, 24, C_INK, 3, 3, .6); shards(d.x, .3, d.z, 7, 2.5); hint('drip'); addShake(.05);
      if (Math.hypot(pa.x - d.x, pa.z - d.z) < .85 && pa.dashT <= 0) hurtPlayer(9 * sc, 'falling glaze');
      for (const e of ents) if (!e.dying && e.st !== 'intro' && !e.cant && Math.hypot(e.a.x - d.x, e.a.z - d.z) < .95) { hurtEnemy(e, 20, 0, 0); e.stun = Math.max(e.stun, 1); }
    }
  }
  drips = drips.filter(d => { if (d.t <= 0) { scene.remove(d.m); scene.remove(d.blob); return false; } return true; });
  // the Honoured Garden's lit stones: come near one and it brightens, then one of the Honoured gets up in front of it
  for (const gv of room.graves) {
    const live = on(gv);
    const near = Math.hypot(pa.x - gv.x, pa.z - gv.z) < 3.6, alive = ents.filter(e => !e.dying).length + tele.length;
    if (live && near && alive < 10) gv.cd -= dt; const w = live && near && gv.cd < 1.2 ? 1 - Math.max(0, gv.cd) / 1.2 : 0;
    gv.mat.opacity = .6 + w * .4 + Math.sin(time * (3 + w * 20)) * .15; gv.pool.material.opacity = .12 + w * .4;
    if (live && gv.cd <= 0) { gv.cd = 8 + rnd(0, 5); hint('grave'); tele.push({ x: gv.x, z: gv.z, t: .9, type: Math.random() < .25 ? 'r' : 'f', honoured: 1, m: sealMark(scene, gv.x, gv.z, .2, 0xa24cff) }); burst(gv.x, .8, gv.z, 18, [.7, .48, 1], 1.5, 2, .7); A.tone(70, .8, 'sawtooth', .04, 20); }
  }
  // the Listening Halls' ears: strike near one and it hears you, glows, and spits hush back
  for (const e of room.ears) {
    const live = on(e); e.cd -= dt; const heard = live && pl.loud > 0 && Math.hypot(pa.x - e.x, pa.z - e.z) < (pl.quiet ? 4 : 8);
    e.charge = heard && e.cd <= 0 ? e.charge + dt : Math.max(0, e.charge - dt * .5);
    e.eye.material.color.setRGB(.1 + e.charge * 1.0, .06 + e.charge * .3, .19 + e.charge * 1.4);
    if (e.charge > .7) { e.charge = 0; e.cd = 3.2; hint('ear'); const an = Math.atan2(pa.x - e.x, pa.z - e.z); fireShot(e.x, e.z, an, 4.6, 9 * sc, 'a Listening Ear'); fireShot(e.x, e.z, an + .3, 4.6, 9 * sc, 'a Listening Ear'); fireShot(e.x, e.z, an - .3, 4.6, 9 * sc, 'a Listening Ear'); S.shot(); burst(e.x, 2.1, e.z, 12, C_RED, 2, 2, .5); }
  }
  pl.loud -= dt;
}
const TUT = [() => `Move with ${gl('move')}`, () => `Strike with ${gl('strike')}. Three in a row ends in a slam`, () => `Dash with ${gl('dash')}. You have two. Nothing can touch you mid-dash`, () => `Flare your torch with ${gl('noise')}. It stuns everything near you`, () => `Throw the Sparkwire with ${gl('spark')}. It sticks and crackles`, () => 'The porcelain on your hands is your health. Keep moving.'];
const TUTT = ['Drag on the left side to move', 'Tap STRIKE. Three in a row ends in a slam', 'Tap DASH. Nothing can touch you mid-dash', 'Tap FLARE. It stuns everything near you', 'Tap SPARK. The wire sticks and crackles', 'The porcelain on your hands is your health. Keep moving.'];
function tutNext() { if (!tut) return; tut.step++; tut.t = 0; S.ui('ok'); }

/* ---------- update ---------- */
let sceneT = null; // a scene waiting to start: {t, who, then}
function typeFrame(dt) {
  if (talk && talk.n < talk.s.length) { const n0 = Math.floor(talk.n); talk.n = Math.min(talk.s.length, O.inst ? talk.s.length : talk.n + dt * 55); const n = Math.floor(talk.n); if (n !== n0) { $('dlgT').textContent = talk.s.slice(0, n); if (n % 3 === 0 && talk.s[n - 1] !== ' ') S.blip(WHO[talk.sp][3]); } }
}
function update(dt) {
  if (pa) { pa.atCamp = state === 'hub' || state === 'title'; pa.fray = pa.atCamp || !run ? 0 : Math.min(1, Math.max(0, (run.room - 1) / (ROOMS - 1)) + (run.ch === 'hall' || run.ch === 'guardian' ? .06 : 0)); }
  if (banner) { banner.t -= dt; if (banner.t <= 0) { banner = null; if (bannerQ.length && !atCamp()) setBanner(...bannerQ.shift()); } }
  hurtT -= dt; wipeT -= dt; comboT -= dt; if (comboT <= 0) comboN = 0;
  if (tut && tut.step >= TUT.length - 1) { tut.t += dt; if (tut.t > 4.5) tut = null; }
  if (pl) { const f = Math.max(0, pl.hp / pl.maxhp); hpLagV = hurtT > 0 ? Math.max(f, hpLagV) : Math.max(f, hpLagV - dt * .5); }
  for (const t of texts) { t.y += .9 * dt; t.t -= dt; t.age = (t.age || 0) + dt; } texts = texts.filter(t => t.t > 0);
  for (const p of parts) { if (p.k === 2) { const dr = Math.exp(-dt * 4); p.vx *= dr; p.vz *= dr; p.vy = p.vy * dr + .25 * dt; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= (p.air || p.k === 2 ? 0 : p.ember ? .4 : 9) * dt; if (p.y < .02) { p.y = .02; p.vy *= -.25; p.vx *= .5; p.vz *= .5; } p.t -= dt; }
  parts = parts.filter(p => p.t > 0);
  fxFrame(dt); shardFrame(dt); sparkFrame(dt); discFrame(dt); fireFrame(dt); ghostFrame(dt); airFrame(dt); vesperFrame(dt); if (run && state !== 'title') meetFrame(dt); if (state === 'play' || state === 'boon') pickFrame(dt);
  fire.scale.set(1 + Math.sin(time * 13) * .15, 1.4 + Math.sin(time * 9) * .4, 1 + Math.cos(time * 11) * .15);

  if (state === 'play' && !paused) { arriveFrame(dt); deckFrame(dt); }
  if (boss && boss.a) { boss.a.strung = boss.st === 'strung'; boss.a.hpFrac = boss.hp / boss.maxhp; if (!boss.a.onShed) boss.a.onShed = deckBell; }
  if (sceneT && state === 'play' && !talk && !paused) { sceneT.t -= dt; if (sceneT.t <= 0) { const w = sceneT.who, f = sceneT.then; sceneT = null; startTalk(w, f); } }

  if (atCamp()) { campUpdate(dt); return; }
  const playing = state === 'play';

  /* player */
  flairFrame(dt);
  pl.inv -= dt; pl.atkT -= dt; pl.atkCd -= dt; pl.comboT -= dt; pl.flareCd -= dt; pl.dsT -= dt; pl.comet -= dt; pl.glz -= dt * (pl.glzRes ? 1.6 : 1); if (pl.mute > 0) { pl.mute -= dt; if (Math.random() < dt * 6) burst(pa.x, 1.6, pa.z, 1, [.92, .9, .86], .3, .6, .4); } layerFrame(dt); chargeFrame(dt); pl.obCd -= dt;
  if (pl.spCh < pl.spMax) { pl.spCd += dt; if (pl.spCd >= pl.spCdMax) { pl.spCd = 0; pl.spCh++; } }
  if (pl.buf > 0) { pl.buf -= dt; if (pl.atkCd <= 0 && pa.dashT <= 0) { pl.buf = 0; attack(pl.aimPad != null || mouse.down); } }
  if (playing && rank() >= 4) lighthouse(dt); // from rank 4 a held strike gathers light instead of repeating
  else if (mouse.down && playing && pl.atkCd <= 0 && pa.dashT <= 0 && pl.buf <= 0) { mouseAim(); attack(true); } // hold to keep swinging
  if (pl.dashCh < pl.dashMax) { pl.dashCd += dt; if (pl.dashCd >= pl.dashCdMax) { pl.dashCd = 0; pl.dashCh++; } }
  if (pa.dashT <= 0) {
    const [mx, mz, mm] = playing && !arrive ? moveInput() : [0, 0, 0];
    if (pl.atkT > 0) { // swinging: a short step in toward the target, then planted; a twirl turns Ode right round
      if (pl.step && pl.step.t > 0) { pl.step.t -= dt; pa.vx = pl.step.vx; pa.vz = pl.step.vz; } else { pa.vx *= Math.exp(-dt * 30); pa.vz *= Math.exp(-dt * 30); }
      pa.yaw = pl.face; if (pl.twT != null && pl.twT >= 0 && pl.twT < .32) { pl.twT += dt; const u = Math.min(1, pl.twT / .32); pa.yaw = pl.face + 6.2832 * (u * u * (3 - 2 * u)); } }
    else if (mm) { if (tut && tut.step === 0 && (tut.mv += dt) > .6) tutNext(); const s = pl.spd * mm * (pl.cling ? .5 : 1) * (pl.inPool && !(pl.shade > 0) ? .55 : 1) * (pl.slip > 0 ? 1.35 : 1) * (pl.shade > 0 ? 1.6 : 1) * (pl.nch != null ? .55 : 1) * (pl.gath != null ? .35 : 1) * (1 - .28 * holdNow()) * (pl.glz > 0 ? .6 : 1) * (pl.smoke ? .62 : 1) * (pl.dark ? .72 : 1); { const k = 1 - Math.exp(-dt * 20); pa.vx += (mx * s - pa.vx) * k; pa.vz += (mz * s - pa.vz) * k; } pl.face = Math.atan2(mx, mz); } // weight: a step to get going, never a teleport to full speed
    else { const k = Math.exp(-dt * 24); pa.vx *= k; pa.vz *= k; if (Math.hypot(pa.vx, pa.vz) < .05) pa.vx = pa.vz = 0; if (pl.aimPad != null) { pl.face = pl.aimPad; pa.yaw += wrapA(pl.face - pa.yaw) * Math.min(1, dt * 14); } }
  }
  if (state === 'dead') { pa.vx = pa.vz = 0; pa.seize = Math.min(.6, pa.seize + dt); pa.control = Math.min(2.5, pa.control + dt * 1.2); }
  else pa.seize = Math.max(0, pa.seize - dt * 1.6);
  pa.update(dt, time); flashUpd(pa, dt); boundFrame(dt); if (pl.glz > 0 && !run.vGlz) { run.vGlz = 1; verse('l_glaze'); }
  if (playing) holdFrame(dt, playing); if (pl.glz > 0) pa.U.uControl.value = Math.max(pa.U.uControl.value, .6);
  if (pa.dashT > 0 && pl.dashHit) for (const e of ents) if (!e.dying && !e.hidden && e.dashed !== pl.lastDash && dist(pa, e.a) < e.r + .5) { e.dashed = pl.lastDash; hurtEnemy(e, pl.dashHit, Math.sin(pa.yaw) * 3, Math.cos(pa.yaw) * 3, false); }
  if (pa.dashT > 0 && room && room.breaks) for (const b of room.breaks) if (!b.gone && Math.hypot(b.x - pa.x, b.z - pa.z) < b.r + .45) smash(b);
  if (pa.dashT > 0) { pl.inv = Math.max(pl.inv, .06); if (Math.random() < .5) burst(pa.x, .05, pa.z, 1, C_DUST, .8, .6, .4); }
  // the dash goes through the room's props (stalls, carts, benches, bell frames, columns) the way Hades' does. Only the arena's
  // walls stop it. If the dash ends inside something, it carries on through (up to a third of a second) rather than popping back
  if (room && state === 'play') {
    if (pa.dashT > 0) pl.thru = 0;
    else if (pl.thru < .3 && solidAt(pa.x, pa.z, pl.r * .6)) { pl.thru += dt; pa.dashT = .02; }
    else pl.thru = 9;
  }
  collide(pa, pl.r, true);
  const nd = DOORS.reduce((a, d) => Math.abs(pa.x - d.x) < Math.abs(pa.x - a.x) ? d : a);
  if (door && !nd.shut && pa.z < -HN + 1.4 && Math.abs(pa.x - nd.x) < 1.6) { pa.x += (nd.x - pa.x) * Math.min(1, dt * 6); if (pa.z < -HN + .8) pa.z -= dt * 3; }
  pa.group.position.x = pa.x; pa.group.position.z = pa.z;
  // the Stillness glazes Ode's hands to porcelain as they weaken
  { // hurt and holding on: below a third of HP Ode hunches, shortens the stride and lets the head hang a little
    const P = pa.P; if (!P.base) P.base = { slouch: P.slouch, stride: P.stride, headDown: P.headDown || 0 };
    const lo = Math.max(0, 1 - pl.hp / pl.maxhp / .34); P.slouch = P.base.slouch + .14 * lo; P.stride = P.base.stride * (1 - .22 * lo); P.headDown = P.base.headDown + .18 * lo; }
  pa.U.uControl.value = Math.max(pa.U.uControl.value, .12 + (1 - pl.hp / pl.maxhp) * .78, pl.glazeT > 0 ? .5 + pl.glazeT * .6 : 0, .12 + holdNow() * .85); pa.control = Math.max(pa.control || 0, holdNow() * .9);
  pa.U.uDesat.value = Math.max(pa.U.uDesat.value, (1 - pl.hp / pl.maxhp) * .35);
  G.uTorchPos.value.set(pa.x + Math.sin(pa.yaw) * .35, 1.55, pa.z + Math.cos(pa.yaw) * .35);
  if (playing && door && !nd.shut && pa.z < -HN - .5) { const nr0 = nd.reward, wantK = nr0 === 'guard' ? CANT_KEY[(GUARD[spec().d] || {}).t] : nr0 === 'spire' ? 'hollis' : null;
    if (wantK && !BUILT[wantK]) { pa.z = -HN - .45; pa.vx = pa.vz = 0; if (!holdDoor) { holdDoor = true; stamp('…'); buildNow(wantK).finally(() => { holdDoor = false; }); } } else { holdDoor = false;
    logRoom(); const nr = nd.reward; if (nr === 'guard') enterRoom(run.room, 'gift', 'guardian'); else if (!spec().boss && run.ch !== 'hall' && run.ch !== 'guardian') enterRoom(run.room, nr === 'warden' ? 'gift' : nr, nr === 'warden' ? 'warden' : 'hall'); else enterRoom(run.room + 1, nr === 'gate' || nr === 'spire' ? 'gift' : nr, 'street'); return; } }
  if (playing) hazards(dt); troubleFrame(dt, playing); happenFrame(dt, playing); cairnFrame(dt, playing);

  /* waves */
  if (playing && run.room < ROOMS && waveI < waves.length && !ents.length && !tele.length) {
    if (!(tut && tut.step === 0 && (tut.wait = (tut.wait || 0) + dt) < 6)) waveT -= dt; // the first room waits for Ode to walk, but never forever
    if (waveT <= 0) {
      if (waves[waveI][0] === 'W') { const Wd = WARDENS[spec().d] || WARDENS[1]; const [wx, wz] = [[0, -3.5], [0, -6.5], [-4, -3], [4, -3], [0, 2], [-6, 0], [6, 0]].find(([x, z]) => clearAt(room, x, z, 1.1)) || [0, -3.5]; tele.push({ x: wx, z: wz, t: 1.6, type: Wd.t, warden: Wd, m: sealMark(scene, wx, wz, .2, 0xe6e0c8) }); waveI++; waveT = .8; S.toll(1); }
      else for (let t of waves[waveI]) { const dd = spec().d || 4, rr = Math.random(); if (t === 'f' && rr < .14 + dd * .03) t = 'r'; else if (t === 'f' && dd >= 2 && rr < .3 + dd * .04) t = 'g'; else if (t === 'f' && dd >= 6 && rr > .8 && ents.filter(o => o.t === 'y' && !o.dying).length + tele.filter(o => o.type === 'y').length < 2) t = 'y';
        let x, z, k = 0; do { x = rnd(-HN + 1.2, HN - 1.2); z = rnd(-HN + 1.2, HN - 2.6); k++; } while (k < 30 && ((k < 24 && (Math.hypot(x - pa.x, z - pa.z) < 4 || Math.hypot(x - pa.x, z - pa.z) > 10)) || !clearAt(room, x, z, .6)));
        tele.push({ x, z, t: 1, type: t, m: sealMark(scene, x, z, .2, 0xa24cff) });
      }
      waveI++; waveT = .8; S.spawn();
    }
  }
  stonesFrame(dt);
  for (const t of tele) {
    t.t -= dt; t.m.scale.setScalar(.45 + (1 - Math.max(0, t.t)) * .55); t.m.rotation.z += dt * 2.4; t.m.material.opacity = .55 + .4 * Math.sin(time * 20) ** 2;
    if (t.t <= 0) { scene.remove(t.m); const ne = mkEnemy(t.type, t.x, t.z); if (t.warden) makeWarden(ne, t.warden); if (t.stone || t.honoured) { ne.stone = t.stone; ne.honoured = 1; if (ne.a.fm) ne.a.fm.forEach(f => { f.base.multiply(new THREE.Color(.86, .8, 1.12)); f.m.uniforms.uTint.value.copy(f.base); }); } if (ne.a.play) { ne.a.play('rise', { snap: true }); ne.cd += .8; } ents.push(ne); burst(t.x, .5, t.z, 16, C_INK, 2, 3, .6); }
  }
  tele = tele.filter(t => t.t > 0);
  // the last of them going down: the world holds its breath for a moment, the way it should when a room is won
  if (playing && room && !room.lastBeat && clearT === -1 && waveI >= waves.length && !tele.length && ents.length && ents.every(e => e.dying) && !ents.some(e => e.cant || e.warden)) {
    room.lastBeat = 1; obSlow = Math.max(obSlow, .55); hitstop = Math.max(hitstop, .08); addShake(.1); rum(160, .35, .35); A.tone(660, .9, 'sine', .03, 990);
    const e = ents[ents.length - 1]; burst(e.a.x, 1, e.a.z, 18, C_TEAL, 2.4, 2, .7); addRing(e.a.x, e.a.z, .2, 7, 2.6, 0, true);
  }
  if (playing && run.room < ROOMS && clearT === -1 && !door && waveI >= waves.length && !ents.length && !tele.length) {
    clearT = 1.4; room.calm = 1; pl.flairT = 1.8; bark('clear', .25); bleed(.45, .95); if (pl.relic.hand) { const h = Math.min(pl.relic.hand, pl.maxhp - pl.hp); if (h > 0) { pl.hp += h; texts.push({ x: pa.x, y: 2.8, z: pa.z, t: 1.2, s: '+' + h + ' · porcelain hand', c: '#e6e0c8', big: false }); } } gainXp(3); if (trouble && !trouble.paid) { trouble.paid = 1; run.embers += 8; run.troubles = (run.troubles || 0) + 1; texts.push({ x: pa.x, y: 2.6, z: pa.z, t: 1.6, s: '+8 glints · ' + TROUBLES[trouble.k][0].toLowerCase(), c: '#3fd6c8', big: false }); } stamp(run.ch === 'warden' ? 'Warden fallen' : run.ch === 'guardian' ? 'The district is quiet' : run.ch === 'street' ? 'Room cleared' : GUARD[spec().d] && !spec().boss ? 'A Cantor is waiting' : ROUTE[run.room + 1].final ? 'The Spire is near' : ROUTE[run.room + 1].boss ? 'The gate is near' : ROUTE[run.room + 1].d !== spec().d ? 'District cleared' : 'Room cleared'); S.clear(); A.music.stinger(1.6); rum(150, .2, .4);
  }
  if (clearT > 0) { clearT -= dt; if (clearT <= 0) { clearT = -2; dropReward(); } }
  if (winT > 0) { winT -= dt; if (winT <= 0) win(); }

  /* enemies */
  for (const e of ents) updEnemy(e, dt, playing && !(pl.slip > 0) && !(pl.shade > 0) && !e.sleep);
  if (dt > 0) spreadOut(dt);
  stringsFrame();
  for (let i = 0; i < ents.length; i++) for (let j = i + 1; j < ents.length; j++) {
    const a = ents[i].a, b = ents[j].a, dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz), m = ents[i].r + ents[j].r;
    if (d < m && d > 0 && !ents[i].dying && !ents[j].dying) { const p = (m - d) / 2; a.x += dx / d * p; a.z += dz / d * p; b.x -= dx / d * p; b.z -= dz / d * p; }
  }
  clingFix();
  ents = ents.filter(e => { if (e.dying && e.dying <= 0) { dropTm(e); removeActor(e.a); return false; } return true; });

  /* shots and rings */
  for (const s of shots) {
    s.x += s.vx * dt; s.z += s.vz * dt; s.t -= dt; s.m.position.set(s.x, 1.1, s.z); s.h.position.copy(s.m.position); s.h.scale.setScalar(1 + Math.sin(time * 30) * .15); shotSpin(s, dt, time);
    if (s.mine) { for (const e of ents) if (!e.dying && !e.hidden && e.st !== 'intro' && Math.hypot(s.x - e.a.x, s.z - e.a.z) < e.r + .25) { hurtEnemy(e, s.dmg, s.vx * .4, s.vz * .4, false); s.t = 0; break; } }
    else if (playing && Math.hypot(s.x - pa.x, s.z - pa.z) < pl.r + .16) { hurtPlayer(s.dmg, s.src); if (s.glaze && pl.inv > .5) pl.glz = 1.6; s.t = 0; }
    if (Math.abs(s.x) > HN || Math.abs(s.z) > HN || !clearAt({ pillars: room.pillars, boxes: room.boxes, pools: [], plan: room.plan }, s.x, s.z, 0)) s.t = 0;
  }
  shots = shots.filter(s => { if (s.t <= 0) { scene.remove(s.m); scene.remove(s.h); burst(s.x, 1.1, s.z, 5, (s.fx && s.fx.burst) || C_RED, 1.5, 1, .3); return false; } return true; });
  for (const r of rings) {
    r.r += r.sp * dt; if (r.m.userData.snd) soundRingSet(r.m, r.r, time, Math.min(1, Math.max(0, (r.max - r.r) * 1.6))); else { r.m.scale.setScalar(Math.max(.01, r.r)); r.m.material.opacity = r.yel ? Math.max(0, 1 - r.r / r.max) : .9; }
    if (playing && !r.yel && !r.hit && r.dmg > 0 && r.r > 0 && Math.abs(Math.hypot(pa.x - r.x, pa.z - r.z) - r.r) < .38) { r.hit = 1; hurtPlayer(r.dmg, r.src || (boss && ED[boss.t] ? ED[boss.t].name : 'Cantor Orsolo')); }
    if (r.all) for (const e of ents) if (!e.dying && !r.hitE.has(e) && !e.cant && Math.abs(Math.hypot(e.a.x - r.x, e.a.z - r.z) - r.r) < .45) { r.hitE.add(e); const an = Math.atan2(e.a.x - r.x, e.a.z - r.z); hurtEnemy(e, r.all, Math.sin(an) * 5, Math.cos(an) * 5); }
  }
  rings = rings.filter(r => { if (r.r >= r.max) { scene.remove(r.m); return false; } return true; });
}

// what the camp says to itself when Ode walks past: short lines over their heads, never a conversation
const BARKS = {
  calder: () => ['Fire needs feeding.', 'Bell three. Still flat.', save.wins ? 'One gate down. Six Cantors left.' : 'The gate first. Then the rest.', save.robe ? 'You brought that robe back. Burn it or wear it. Not by my fire.' : 'Watch the sky in there. Kites.', 'Keep it lit.', 'Hm. The hum is louder tonight.'],
  pell: () => ['Forty-one lamps...', 'Where did I put the good wire?', 'Who keeps taking my pliers?', save.lost.includes('x1') ? '(polishing a brass badge)' : 'A badge is a promise you wear.', 'Oil, wick, cage. Oil, wick, cage.'],
  sable: () => ['Drains are dry tonight. Good.', 'Six letters to carry. Seven.', 'Nobody watches the drains.', 'My feet hurt. Worth it.', save.vesperSeen ? "Left salt out for your dragon." : 'Something big moves on the wall at night.'],
  kesh: () => ['(chirp)', '(it digs in the salt, very seriously)', '(sneezes)', save.gear.includes('horns') ? '(its antler buds glow a little)' : '(it watches you, then the wall)'],
  vesper: () => ['(a slow breath, like a forge)', '(one eye opens)', '(the salt under it hums)']
};
let barkS = null, barkCd = 3;
function barkFrame(dt) {
  if (barkS) { barkS.t -= dt; if (barkS.t <= 0 || talk || state !== 'hub') barkS = null; return; }
  barkCd -= dt; if (barkCd > 0 || talk || state !== 'hub' || curScreen() !== 'hub' || banner || hintT > 0) return;
  const who = [['calder', calder], ['pell', pell], ['sable', sable], ['kesh', keshC], ['vesper', save.vesperSeen && vesPerch ? { x: CAMPW.proj.vesperPos[0] - 1.1, z: CAMPW.proj.vesperPos[2] - .3 } : null]]
    .filter(([id, a]) => a && Math.hypot(a.x - pa.x, a.z - pa.z) < 5.5);
  if (!who.length) return;
  const [id, a] = who[ri(who.length)], L = BARKS[id](), o = HUB.objs.find(x => x.id === id);
  barkS = { a, text: L[ri(L.length)], t: 3.4, head: (o && o.head || 1.8) + (id === 'vesper' ? 1.4 : 0) + (marks[id] ? .75 : 0) }; barkCd = rnd(6, 11);
}
// the camp between runs: Ode walks, the Static turn to look, the fire and the arch breathe
function campUpdate(dt) {
  CAMPW.glow.material.opacity = .25 + .1 * Math.sin(time * 1.7);
  CAMPW.lights.forEach((b, i) => { b.material.opacity = .75 + .25 * Math.sin(time * 2 + i * 1.7); });
  if (Math.random() < dt * 14) parts.push({ x: CAMP.x + rnd(-.2, .2), y: .5, z: CAMP.z + rnd(-.2, .2), vx: rnd(-.3, .3), vz: rnd(-.3, .3), vy: rnd(1.5, 3), t: rnd(.8, 1.6), c: [1, .55, .18], ember: 1 }); // sparks off the fire
  if (CAMPW.led) CAMPW.led.material.opacity = audioOn && A.music.current() ? .6 + .4 * Math.sin(time * 6) : .25;
  if (!pa) return;
  const free = state === 'hub' && !talk && curScreen() === 'hub';
  const [mx, mz, mm] = free ? moveInput() : [0, 0, 0];
  if (mm) { const s = 3.6 * mm; pa.vx = mx * s; pa.vz = mz * s; } else pa.vx = pa.vz = 0;
  if (talk) faceTo(pa, (talk.actor || pa).x, (talk.actor || pa).z, dt, 6);
  pa.seize *= .9; pa.update(dt, time); flashUpd(pa, dt);
  // keep Ode inside the camp and out of the furniture
  const lx = pa.x - CAMP.x, lz = pa.z - CAMP.z, d = Math.hypot(lx, lz), R = HUB.bounds;
  if (d > R) { pa.x = CAMP.x + lx / d * R; pa.z = CAMP.z + lz / d * R; }
  const pc = []; if (save.proj.dummy) pc.push({ x: CAMP.x - .6, z: CAMP.z + 5, r: .35 }); if (save.proj.stage) pc.push({ x: CAMP.x - 4.4, z: CAMP.z + 4.7, r: 1.1 }); if (save.proj.rack) pc.push({ x: CAMP.x + 5.5, z: CAMP.z + .9, r: .6 });
  { const P = CAMPW.proj; for (let i = 1; i <= 5; i++) if (P['set' + i].visible) { const c0 = P['set' + i + 'Col']; pc.push({ x: CAMP.x + c0[0], z: CAMP.z + c0[1], r: c0[2] }); }
    for (const k of ['tally', 'relic', 'chart', 'tower', 'shrine']) { const c0 = P[k + 'Col'], on = P[k === 'relic' ? 'relics' : k].visible; if (on && c0) pc.push({ x: CAMP.x + c0[0], z: CAMP.z + c0[1], r: c0[2] }); }
    if (P.setFire && P.set1.visible) P.setFire.material.opacity = .5 + .25 * Math.sin(time * 9) * Math.sin(time * 5.3); if (P.flag && P.set3.visible) { const a = P.flag.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setZ(i, Math.sin(time * 3 + x * 4) * .08 * (x + .65)); } a.needsUpdate = true; }
    if (P.shrine.visible) P.shrineC.forEach((f, i) => f.material.opacity = .7 + .3 * Math.sin(time * 7 + i * 2)); if (save.proj.rehang && P.relic.e.visible) P.relic.e.rotation.z = Math.sin(time * 1.3) * .12; }
  if (keshC) { const k = keshC; k.wt = (k.wt || 0) - dt; if (k.wt <= 0) { k.wt = rnd(2, 5); k.tx = k.hx + rnd(-1.6, 1.6); k.tz = k.hz + rnd(-1.4, 1.4); } const near2 = dist(k, pa) < 3; if (!near2 && k.tx != null) { const dx = k.tx - k.x, dz = k.tz - k.z, dd = Math.hypot(dx, dz); if (dd > .1) { k.x += dx / dd * dt * .9; k.z += dz / dd * dt * .9; k.g.rotation.y += wrapA(Math.atan2(dx, dz) - k.g.rotation.y) * Math.min(1, dt * 4); } } k.g.position.set(k.x, 0, k.z); keshAnim(k, dt, near2 || (talk && talk.who === 'kesh') ? pa : null); }
  if (vesPerch && vesPerch.g.visible) { const P = CAMPW.proj.vesperPos, v = vesPerch; v.head.position.set(P[0] - 1.1, P[1] + .9 + Math.sin(time * .8) * .06, P[2] - .3); v.head.rotation.y = -2.2 + Math.sin(time * .3) * .3; v.segs.forEach((s, i) => s.position.set(P[0] - .8 + Math.sin(i * .7) * .6, P[1] + .5 - i * .05 + Math.sin(time * .8 - i * .4) * .04, P[2] + i * .32)); v.wl.position.set(P[0], P[1] + .6, P[2] + .6); v.wr.position.copy(v.wl.position); v.wl.rotation.set(0, -1.2, .9 + Math.sin(time * .5) * .05); v.wr.rotation.set(0, -1.2, -.9); }
  barkFrame(dt); dummyFrame(dt); if (save.proj.garden) CAMPW.proj.gardenGlow.forEach((g, i) => g.material.opacity = .1 + .07 * Math.sin(time * 1.3 + i));
  for (const c of CAMPW.cols.concat(pc, camp.map(a => ({ x: a.x, z: a.z, r: .45 })))) { const dx = pa.x - c.x, dz = pa.z - c.z, m = Math.hypot(dx, dz), r = c.r + .3; if (m < r && m > 0) { pa.x = c.x + dx / m * r; pa.z = c.z + dz / m * r; } }
  pa.group.position.x = pa.x; pa.group.position.z = pa.z;
  near = free ? hubNear() : null; $('hubHelp').classList.toggle('hidden', !free);
  for (const a of camp) {
    a.vx = a.vz = 0; const dd = dist(a, pa);
    if (a === sable && state === 'hub' && !talk) { // Sable can't sit still: paces the post, checks the fence, comes back
      a.hx = a.hx ?? a.x; a.hz = a.hz ?? a.z; a.pt = (a.pt || 0) - dt;
      if (Math.hypot(pa.x - a.hx, pa.z - a.hz) < 4.2) { a.tx = a.hx; a.tz = a.hz; a.away = false; a.pt = Math.max(a.pt, 3); } // Ode's coming over: back to the post
      if (a.pt <= 0) { a.pt = rnd(4, 8); a.away = !a.away; a.tx = a.away ? a.hx + rnd(-2.2, -1) : a.hx; a.tz = a.away ? a.hz + rnd(-1.6, 1.6) : a.hz; }
      if (a.tx != null) { const dx = a.tx - a.x, dz = a.tz - a.z, m = Math.hypot(dx, dz); if (m > .12) { a.vx = dx / m * 1.1; a.vz = dz / m * 1.1; a.x += a.vx * dt; a.z += a.vz * dt; a.yaw += wrapA(Math.atan2(dx, dz) - a.yaw) * Math.min(1, dt * 6); a.group.position.set(a.x, 0, a.z); a.update(dt, time); continue; } }
    }
    if (talk && talk.actor === a || state === 'hub' && dd < 3.2) faceTo(a, pa.x, pa.z, dt, 4); else a.yaw += wrapA(a.baseYaw - a.yaw) * Math.min(1, dt * 2);
    a.update(dt, time);
  }
}
function faceTo(a, x, z, dt, k = 8) { a.yaw += wrapA(Math.atan2(x - a.x, z - a.z) - a.yaw) * Math.min(1, dt * k); }
function updEnemy(e, dt, playing) {
  const a = e.a;
  if (e.ward > 0) e.ward -= dt;
  if (e.warden && !e.dying && playing && e.stun <= 0) wardenFrame(e, dt);
  if (e.dying && e.tl) { scene.remove(e.tl); e.tl = null; }
  if (e.dying && e.wl) { if (e.wl.parent) e.wl.parent.remove(e.wl); e.wl = null; if (pl.bound && pl.bound.e === e) unbind('snap'); }
  wakeFrame(e);
  if (e.dying) {
    e.dying -= dt; a.vx = a.vz = 0; a.echoAmt = 1.2;
    if (e.t === 'v') { a.seize = 1; a.sink = (1.3 - e.dying) * 1.4; }
    else if (e.t === 'w') { // a kite that falls is let go: the violet goes out of its eyes, it turns warm and flies off the top of the world
      if (!a.freed) { a.freed = 1; save.freed = (save.freed || 0) + 1; a.mode = 'freed'; for (const f of a.fm) f.base.setRGB(.55, 1.15, 1.05); if (a.gz) a.gz.visible = false; burst(a.x, a.y, a.z, 24, C_TEAL, 2.5, 2, .8); A.tone(880, .5, 'sine', .035, 440); }
      a.ty = 9; a.vx = Math.sin(a.yaw) * 3; a.vz = Math.cos(a.yaw) * 3; if (Math.random() < dt * 20) burst(a.x, a.y, a.z, 1, C_TEAL, .3, .5, .7); a.update(dt); flashUpd(a, dt); return;
    }
    else if (e.woke) { a.seize = 0; a.control = 0; a.echoAmt = 0; if (Math.random() < dt * 8) burst(a.x, rnd(.4, 1.4), a.z, 1, [1, .85, .6], .3, 1.2, 1); if (e.dying < .5 && !e.shat) { e.shat = 1; wakeGhost(a.x, a.z, false); burst(a.x, 1, a.z, 50, [1, .88, .65], 1.2, 3, 1.4); A.tone(660, .6, 'sine', .04, 220); } if (e.dying < .45) a.group.visible = Math.random() < e.dying * 2; }
    else {
      // the Stillness takes the whole body to porcelain, then it breaks
      a.seize = e.dying < .5 ? 1 : .25; a.control = 1 + (1.3 - e.dying) * 3; a.sink = Math.max(0, (.45 - e.dying) * 2.2);
      if (e.t === 'e' && e.dying < 1 && !e.gagX) { e.gagX = 1; if (a.regGag) a.regGag(); S.vellVoice(); burst(a.x, 1.75, a.z, 10, [.9, .7, .4], 1.6, 1.5, .5); } // the gag cracks, and he makes one sound
      if (e.dying < .45 && !e.shat) { e.shat = 1; burst(a.x, .8, a.z, 34, C_INK, 3.2, 3.5, .9); burst(a.x, .1, a.z, 12, C_DUST, 2, .6, .6); S.shatter(); shards(a.x, .9, a.z, e.t === 'b' ? 26 : 16, 3.5); crackFx(a.x, a.z, e.t === 'b' ? 1.2 : .8); }
    }
    a.update(dt, time); flashUpd(a, dt); return;
  }
  if (e.t === 'w') { kiteAI(e, dt, playing); return; }
  if (e.t === 'x') { if (e.turret) turretFrame(e, dt); a.update(dt); flashUpd(a, dt); return; }
  const d = dist(a, pa), ax = (pa.x - a.x) / (d || 1), az = (pa.z - a.z) / (d || 1);
  let vx = 0, vz = 0;
  e.kx *= Math.pow(.002, dt); e.kz *= Math.pow(.002, dt); burnFrame(e, dt); if (e.chill > 0) e.chill -= dt;
  if (e.tm && ((e.st !== 'wind' && e.st !== 'aim') || e.dying)) dropTm(e);
  if (e.stun > 0) { e.stun -= dt; a.seize = 0; if (e.held > 0) { e.held -= dt; a.seize = 1; a.control = 1.5; if (Math.random() < dt * 6) burst(a.x, 1.2, a.z, 1, C_INK, .6, .5, .4); } }
  else if (playing) {
    e.cd -= dt; e.stT -= dt;
    if (e.t === 'f') {
      if (e.st === 'march') { vx = e.mx * 1.5; vz = 0; a.seize = .25; } // in procession: eyes down, one pace, whatever is in the room
      else if (e.st === 'chase') { e.waitT = (e.waitT || 0) - dt;
        if (e.waitT > 0 && d < 2.2) { const c = e.circ ?? (e.circ = Math.random() < .5 ? -1 : 1), back = d < 1.7 ? .7 : 0; vx = (-az * c - ax * back) * e.spd * .5; vz = (ax * c - az * back) * e.spd * .5; faceTo(a, pa.x, pa.z, dt, 6); } // waiting its turn: it sidles round, eyes on you
        else if (d > 1.05) { [vx, vz] = stilledStep(e, d, ax, az); } else faceTo(a, pa.x, pa.z, dt); e.gCd = (e.gCd ?? rnd(2, 6)) - dt;
        if (d < 1.25 && e.cd <= 0 && canAtk(e)) { e.st = 'wind'; e.stT = e.wT = .5; e.atk = run.room >= 3 && Math.random() < .35 ? 'two' : 'one'; e.second = 0; a.play('chop'); S.windup('f', .5); e.tm = chopMark(scene, a.x, a.z, a.yaw, 1.45); }
        else if (d > 1.7 && d < 3 && e.cd <= 0 && e.gCd <= 0 && run.room >= 2 && canAtk(e) && !ents.some(o => o.atk === 'grasp' && (o.st === 'wind' || o.st === 'grab'))) { // both hands, from further off: if they close on Ode, they hold on
          e.st = 'wind'; e.stT = e.wT = .55; e.atk = 'grasp'; e.gCd = rnd(5, 8); e.ldx = ax; e.ldz = az; a.slots = []; a.play('grasp', { snap: true }); S.windup('f', .55); e.tm = lungeMark(scene, 3.2, 1.1); lungeMarkSet(e.tm, a.x, a.z, ax, az, 0); } }
      else if (e.st === 'wind' && e.atk === 'grasp') { if (e.stT > .15) { e.ldx = ax; e.ldz = az; faceTo(a, pa.x, pa.z, dt, 6); } a.seize = Math.min(.4, a.seize + dt * 2); if (e.tm) lungeMarkSet(e.tm, a.x, a.z, e.ldx, e.ldz, 1 - Math.max(0, e.stT) / e.wT);
        if (e.stT <= 0) { e.st = 'grab'; e.stT = .3; e.hitP = 0; } }
      else if (e.st === 'grab') { vx = e.ldx * 8.5; vz = e.ldz * 8.5; if (Math.random() < .5) burst(a.x, .08, a.z, 1, C_DUST, 1, .5, .3);
        if (!e.hitP && d < 1.1 && pa.dashT <= 0 && pl.inv <= 0) { e.hitP = 1; const hp0 = pl.hp; hurtPlayer(e.dmg * .7, 'a Stilled'); if (pl.hp < hp0) { pl.glz = Math.max(pl.glz, 1.1); pa.x -= ax * .45; pa.z -= az * .45; texts.push({ x: pa.x, y: 2.7, z: pa.z, t: 1, s: 'held', c: '#e8e4d8', big: false }); burst(pa.x, 1.2, pa.z, 10, C_INK, 1.5, 1, .5); } }
        if (e.stT <= 0) { e.st = 'rec'; e.atk = null; e.cd = 1.5; if (e.hitP) e.stT = .6; else { e.stT = 1.1; a.slots = []; a.play('stagger', { snap: true, speed: 1.2 }); burst(a.x, .05, a.z, 8, C_DUST, 2.5, .6, .4); } } } // grabbed at nothing: open for a moment
      else if (e.st === 'wind') {
        faceTo(a, pa.x, pa.z, dt, 5); a.seize = Math.min(.45, a.seize + dt * 2); if (e.tm) chopMarkSet(e.tm, a.x, a.z, a.yaw, 1 - Math.max(0, e.stT) / (e.wT || .5)); // the Cantors take the arm, and the floor crazes where it will come down
        if (e.stT <= 0) { if (dist(a, pa) < (e.second ? 1.6 : 1.45) && (!e.second || Math.abs(wrapA(Math.atan2(pa.x - a.x, pa.z - a.z) - a.yaw)) < 1.5)) hurtPlayer(e.dmg * (e.second ? .8 : 1), 'a Stilled'); burst(a.x + Math.sin(a.yaw) * .9, .08, a.z + Math.cos(a.yaw) * .9, 7, C_DUST, 2, 1, .4); S.land('f');
          if (e.atk === 'two' && !e.second) { e.second = 1; e.st = 'wind'; e.stT = e.wT = .32; dropTm(e); a.slots = []; a.play('rake', { snap: true, speed: .4 }); S.windup('f', .3); e.tm = chopMark(scene, a.x, a.z, a.yaw, 1.6, 2.9); } // and back across, wider, before you have stepped in
          else { e.st = 'rec'; e.stT = e.second ? .8 : .5; e.cd = e.second ? 1.8 : 1.3; e.atk = null; e.second = 0; } }
      } else if (e.st === 'rec' && e.stT <= 0) e.st = 'chase';
      if (e.st !== 'wind') a.seize = Math.max(0, a.seize - dt * 2);
    } else if (e.t === 'v') {
      a.wind = e.st === 'wind'; e.evCd = (e.evCd || 0) - dt;
      if (e.evT > 0) { e.evT -= dt; vx = e.evx * 9 - ax * 3; vz = e.evz * 9 - az * 3; if (Math.random() < dt * 40) burst(a.x, 1.2, a.z, 1, [.85, .82, .75], .6, .4, .4); } // off the swing in a puff of wing dust
      else if (e.st === 'chase' && pl.atkT > 0 && d < 2.9 && e.evCd <= 0) { e.evCd = 2.4; e.evT = .22; e.evx = -az * e.strafe; e.evz = ax * e.strafe; e.strafe *= -1; }
      else if (e.st === 'chase') {
        if (d < 3.4) { vx = -ax * e.spd; vz = -az * e.spd; } else if (d > 6) { vx = ax * e.spd; vz = az * e.spd; } else { vx = -az * e.strafe * e.spd * .6; vz = ax * e.strafe * e.spd * .6; }
        if (Math.abs(a.x) > HN - 1 || Math.abs(a.z) > HN - 1) e.strafe *= -1;
        if (e.cd <= 0 && d < 9 && canAtk(e)) { e.st = 'wind'; e.stT = .6; S.windup('v', .6); }
      } else if (e.st === 'wind') {
        faceTo(a, pa.x, pa.z, dt, 10); if (!e.tm) e.tm = lungeMark(scene, 6, .42); lungeMarkSet(e.tm, a.x, a.z, ax, az, 1 - Math.max(0, e.stT) / .6); // where the flame will fly: a pale line that hardens as it comes
        if (e.stT <= 0) { dropTm(e);
          const an = Math.atan2(pa.x - a.x, pa.z - a.z); fireShot(a.x, a.z, an, 5.2, e.dmg);
          if (run.room >= 3) { fireShot(a.x, a.z, an + .25, 5.2, e.dmg); fireShot(a.x, a.z, an - .25, 5.2, e.dmg); }
          e.st = 'chase'; e.cd = 2.3 + Math.random(); S.shot();
        }
      }
    } else if (e.t === 'n') { [vx, vz] = snufferAI(e, dt, d, ax, az);
    } else if (e.t === 'y') { [vx, vz] = binderAI(e, dt, d, ax, az);
    } else if (e.t === 'o') { [vx, vz] = foeAI(e, dt, d, ax, az);
    } else if (e.t === 'g' || e.t === 'r') { [vx, vz] = (e.t === 'g' ? glazerAI : penitentAI)(e, dt, d, ax, az);
    } else if (e.t === 'b') {
      if (e.st === 'chase') { vx = ax * e.spd; vz = az * e.spd; e.chCd = (e.chCd ?? rnd(1.5, 4.5)) - dt;
        if (d > 4.6 && d < 9.5 && e.chCd <= 0 && e.cd <= 0) { e.st = 'aim'; e.stT = .85; e.ldx = ax; e.ldz = az; a.slots = []; a.play('brace', { snap: true }); S.windup('b', .85); e.tm = lungeMark(scene, 8, 1.7); lungeMarkSet(e.tm, a.x, a.z, ax, az, 0); vx = vz = 0; }
        else if (d < 2 && e.cd <= 0) { e.st = 'wind'; e.stT = .9; a.play('bellslam'); S.windup('b', .9); e.tm = slamMark(scene, a.x, a.z, 2.1); } }
      else if (e.st === 'wind') {
        faceTo(a, pa.x, pa.z, dt, 3); a.seize = Math.min(.6, a.seize + dt * 1.5); slamMarkSet(e.tm, 1 - Math.max(0, e.stT) / .9); e.tm.position.set(a.x, .035, a.z);
        if (e.stT <= 0) {
          dropTm(e); crackFx(a.x, a.z, 2); shards(a.x, .3, a.z, 10, 3); if (dist(a, pa) < 2.1) hurtPlayer(e.dmg, 'a Bellwarden'); addShake(.18); S.land('b'); rum(180, .7 * Math.max(.2, 1 - dist(a, pa) / 7), .3);
          burst(a.x, .05, a.z, 30, C_DUST, 5, 1.5, .6); addRing(a.x, a.z, .3, 9, 2.2, 0, false); e.st = 'rec'; e.stT = .7; e.cd = 2.4;
        }
      } else if (e.st === 'aim') { // the charge: it sets its shoulder and follows you with it, then stops following. That is when to move
        if (e.stT > .28) { e.ldx = ax; e.ldz = az; faceTo(a, pa.x, pa.z, dt, 6); } a.seize = Math.min(.5, a.seize + dt * 1.5); if (e.tm) lungeMarkSet(e.tm, a.x, a.z, e.ldx, e.ldz, 1 - Math.max(0, e.stT) / .85);
        if (e.stT <= 0) { e.st = 'charge'; e.stT = .84; e.hitP = 0; e.lx = a.x; e.lz = a.z; e.stuck = 0; e.ran = new Set(); a.slots = []; a.play('shoulder', { snap: true }); S.land('f'); }
      } else if (e.st === 'charge') {
        vx = e.ldx * 9.5; vz = e.ldz * 9.5; a.seize = 0; if (Math.random() < dt * 50) burst(a.x, .05, a.z, 1, C_DUST, 1.5, .6, .4);
        if (!e.hitP && d < 1.3 && pa.dashT <= 0) { e.hitP = 1; hurtPlayer(e.dmg * 1.1, 'a Bellwarden'); addShake(.2); }
        for (const o of ents) if (o !== e && !o.dying && !o.cant && !e.ran.has(o) && dist(o.a, a) < 1.2) { e.ran.add(o); hurtEnemy(o, 10, e.ldx * 7, e.ldz * 7); o.stun = Math.max(o.stun, .7); } // it does not go round its own
        const moved = Math.hypot(a.x - e.lx, a.z - e.lz); e.lx = a.x; e.lz = a.z; if (dt > 0 && moved < 9.5 * dt * .35) e.stuck += dt; else e.stuck = 0;
        if (e.stuck > .08) { e.st = 'rec'; e.stT = 1.1; e.stun = 1.5; e.cd = 1.5; e.chCd = 6 + Math.random() * 3; crackFx(a.x + e.ldx * .8, a.z + e.ldz * .8, 1.2); shards(a.x, .8, a.z, 8, 3); S.land('b'); addShake(.22); a.slots = []; a.play('stagger', { snap: true, speed: .7 }); texts.push({ x: a.x, y: 2.9, z: a.z, t: 1, s: 'stunned', c: '#e8e4d8', big: false }); } // into a wall: open for a moment
        else if (e.stT <= 0) { e.st = 'rec'; e.stT = .8; e.cd = 1.2; e.chCd = 5.5 + Math.random() * 3; a.slots = []; a.play('stagger', { snap: true, speed: 1.1 }); }
      } else { a.seize = Math.max(0, a.seize - dt * 2); if (e.st === 'rec' && e.stT <= 0) e.st = 'chase'; }
    } else { e.moveX = e.moveZ = 0; updBoss(e, dt, d, ax, az); vx = e.moveX; vz = e.moveZ; }
  }
  if (e.cant && e.st === 'tele' || e.st === 'intro') { vx = 0; vz = 0; }
  if (e.chill > 0) { vx *= .5; vz *= .5; } a.vx = vx + e.kx; a.vz = vz + e.kz;
  if (Math.hypot(vx, vz) < .05 && e.st !== 'intro' && Math.hypot(e.kx, e.kz) < .5) faceTo(a, pa.x, pa.z, dt, 4);
  a.update(dt, time); flashUpd(a, dt); react(e, dt);
  collide(a, e.r, false);
  if (a.group && a.group.position) { if (e.t !== 'v' && e.t !== 'w') a.group.position.set(a.x, -(a.sink || 0), a.z); }
}
// Bodies don't stack: anyone on foot is eased apart from whoever they overlap, so a crowd stands as a crowd and you can count it.
// The heavy (Cantors, Bellwardens) are not moved by the light; a body mid-lunge or mid-charge goes where it's going.
const NOSPREAD = new Set(['lunge', 'charge', 'grab', 'cling', 'intro', 'march']);
function spreadOut(dt) {
  const L = []; for (const e of ents) if (!e.dying && !e.hidden && e.t !== 'v' && e.t !== 'w' && e.t !== 'x' && !NOSPREAD.has(e.st) && e.a) L.push(e);
  const k = Math.min(1, dt * 10);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const A = L[i], B = L[j], dx = B.a.x - A.a.x, dz = B.a.z - A.a.z, need = (A.r + B.r) * .92, d2 = dx * dx + dz * dz;
    if (d2 >= need * need) continue;
    const d = Math.sqrt(d2) || .01, ux = d2 ? dx / d : Math.cos(i), uz = d2 ? dz / d : Math.sin(i), push = (need - d) * k;
    const wa = A.cant || A.t === 'b' ? 1 : 0, wb = B.cant || B.t === 'b' ? 1 : 0, sa = wa && !wb ? 0 : !wa && wb ? 1 : .5;
    A.a.x -= ux * push * sa; A.a.z -= uz * push * sa; B.a.x += ux * push * (1 - sa); B.a.z += uz * push * (1 - sa);
  }
  for (const e of L) collide(e.a, e.r, false);
}
// Turn-taking, the way a good brawl reads: only so many of the hushed may be winding up at once. The rest hold off and
// circle, waiting their turn. Cantors and Wardens never wait. More may swing together the deeper Ode gets.
const BUSY = new Set(['wind', 'aim', 'grab', 'lunge', 'charge', 'cast']);
function canAtk(e) {
  if (e.cant || e.warden || !run) return true;
  let n = 0; for (const o of ents) if (o !== e && !o.dying && !o.cant && BUSY.has(o.st)) n++;
  const cap = (run.room <= 2 ? 2 : run.room <= 5 ? 3 : 4) + (trouble && trouble.k === 'drill' ? 1 : 0);
  if (n < cap) return true;
  e.cd = Math.max(e.cd, rnd(.3, .7)); e.waitT = .8; return false;
}
// How the Stilled walk. They do not queue: each holds its own angle off the straight line and comes round the side.
// And they move on the Cantors' count: held a moment, then walked forward, so a crowd of them surges and stops together.
function stilledStep(e, d, ax, az) {
  if (e.slot == null) { e.slot = rnd(-1, 1); e.beat = rnd(0, .7); }
  let dx = ax, dz = az; if (d > 2) { const k = e.slot * Math.min(.95, (d - 2) * .28); dx = ax * Math.cos(k) - az * Math.sin(k); dz = az * Math.cos(k) + ax * Math.sin(k); }
  const drill = trouble && trouble.k === 'drill', u = Math.max(0, Math.sin(time * (drill ? 2.7 : 2.2) + (drill ? 0 : e.beat))), pulse = drill ? .2 + 3 * u * u : .5 + 1.1 * u;
  if (u < .06 && e.a.seize < .3) e.a.seize = drill ? .5 : .3; // the held beat
  return [dx * e.spd * pulse, dz * e.spd * pulse];
}
/* ---------- troubles: the one thing about a chamber that is different this time. Chosen fresh every run, never the same twice running ---------- */
const TROUBLES = {
  bell: ['THE BELL HOUR', 'A bell over this room tolls on the count. Its note hurts the Stilled too.'],
  dark: ['LAMPS OUT', 'The Snuffers have been through here. You see what your torch reaches, and no further.'],
  tide: ['THE HUSH RISES', 'It is coming in from the walls. Finish this before it closes.'],
  kites: ['WATCHED', 'Kites over this room. Hollis is looking through them.'],
  lamp: ['A KEPT LAMP', 'Somebody kept a lamp lit here. In its light your strikes land harder.'],
  drill: ['THE DRILL', 'The Stilled here move on the count, all at once, and faster for it.'],
  firing: ['THE FIRING', 'The kilns are lit. Where the floor cracks orange, glaze steam comes up through it. It fires whatever is standing there.'],
  vigil: ['THE VIGIL', 'Mourners keep candles for the Honoured. While one burns, the Stilled here are kept. Put the candles out.'],
  session: ['IN SESSION', 'The council is sitting. Every verdict comes down in a straight line, on whoever is in it.'],
  hands: ['WHAT THEY TAKE', 'The walls are listening here. Porcelain hands come out of them for whatever you carry. Keep off the walls, or break a hand to get back what it took.'],
  lullaby: ['THE LULLABY', 'The hum keeps coming back in this room, soft, like somebody singing you to sleep. Keep swinging, keep moving. Don\'t drift off.']
};
let trouble = null;
/* ---------- lines from the lamp songs: lived, they come back to Ode ---------- */
const VERSES = [
  ['k_bolt', 'k', 'I bolt the doors, I shade the windows and kill the light', 'a room with its lamps out'],
  ['k_walls', 'k', 'I watch the walls, wondering what they\'ll take tonight', 'a room where the walls reach for you'],
  ['k_cantor', 'k', 'I hear the humming of a cantor just outside', 'when the First looks in'],
  ['k_drift', 'k', 'I can\'t drift off, the humming always comes back', 'a room that sings you to sleep'],
  ['k_crack', 'k', 'Keep my lamp lit, the porcelain begins to crack', 'a lamp somebody kept'],
  ['k_rules', 'k', 'Seven little rules they taught me in my sleep', 'a run lived by one of the rules'],
  ['k_echo', 'k', 'Another echo wearing memories of me', 'somebody behind you, in your coat'],
  ['k_hands', 'k', 'Wake up and I look down. Are my hands white?', 'an echo that is not a friend'],
  ['k_letter', 'k', 'There\'s a letter underneath the corner of my bed', 'under the bedroll, at camp'],
  ['k_fire', 'k', 'There\'s a fire out there, burning signal bright', 'a beacon, lit'],
  ['k_robe', 'k', 'The robe was white, the wire was teal', 'a white robe, broken'],
  ['l_glaze', 'l', 'I crumble underneath the glaze', 'glaze, on you'],
  ['l_seven', 'l', 'Voices of the Seven fill my days', 'a room where the council sits'],
  ['l_foe', 'l', 'Echoes in my room, friend or foe?', 'an echo that turns'],
  ['l_letters', 'l', 'Letters in my hands from a life I don\'t know', 'a letter, found inside'],
  ['l_break', 'l', 'Breaking off my glaze now', 'glaze, broken off'],
  ['l_throat', 'l', 'You\'ll have to glaze my throat and steal the sound from the air', 'knocking, in the Glazeworks'],
  ['l_wires', 'l', 'You\'ll have to tie me down with the wires of the damned', 'teal wire, on you'],
  ['l_hear', 'l', 'If you hear anyone', 'somebody humming wrong, hidden'],
  ['l_hands', 'l', 'I\'ll raise my hands', 'a relic, lifted'],
  ['l_carry', 'l', 'Lamplight, lamplight, carry me', 'every lantern, carried']
];
const SONGN = { k: 'KEEP MY LAMP LIT', l: 'LAMPLIGHT, CARRY ME' };
const songDone = k => VERSES.filter(v => v[1] === k).every(v => (save.verses || []).includes(v[0]));
function verse(id) {
  save.verses = save.verses || []; if (save.verses.includes(id)) return; const V = VERSES.find(v => v[0] === id); if (!V) return;
  save.verses.push(id); save.scrap += 1; const jid = 'song_' + V[1]; jUnlock(jid); if (!save.jNew.includes(jid)) save.jNew.push(jid); store(); ledDots();
  A.tone(660, .7, 'triangle', .025, 990); setTimeout(() => A.tone(880, .8, 'triangle', .02, 1320), 160);
  if (pa && (state === 'play' || atCamp())) texts.push({ x: pa.x, y: 3.1, z: pa.z, t: 2.6, s: '♪ ' + V[2], c: '#c9a8ff', big: false });
  stamp('A verse comes back · +1 scrap');
  if (songDone(V[1])) setTimeout(() => showBanner(SONGN[V[1]], V[1] === 'k' ? 'Every line of it, lived. You will not forget this one. From now on the torch flares sooner (cooldown -15%) on every run.' : 'Every line of it, lived. It carries you now: every run starts with +10 max health.'), 2600);
}
// a Wirebinder: a Stilled in a white robe, with a spool of teal wire on its back
let bindM = null;
function binderDress(a) {
  if (a.fm) a.fm.forEach(f => { f.base.lerp(new THREE.Color(1.2, 1.2, 1.25), .55); f.m.uniforms.uTint.value.copy(f.base); });
  if (!bindM) bindM = { wire: basic(0x3fd6c8, .9, true), dark: surfMat(envU(), [.2, .2, .22]) };
  const g = new THREE.Group(); g.position.set(0, 1.25, -.3); a.group.add(g); const sp = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.2, .2, .22, 12), 11), bindM.dark); sp.rotation.z = Math.PI / 2; g.add(sp);
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(.2, .018, 4, 20), bindM.wire); c.rotation.y = Math.PI / 2; c.position.x = -.07 + i * .07; g.add(c); }
  const coil = new THREE.Mesh(new THREE.TorusGeometry(.13, .015, 4, 16), bindM.wire); coil.position.set(.42, .95, .18); coil.rotation.x = 1.2; a.group.add(coil);
}
function wireLine(e, x, y, z) {
  if (!e.wl) { e.wl = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0x3fd6c8, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); e.wl.frustumCulled = false; (roomG || scene).add(e.wl); }
  const a = e.a, P = e.wl.geometry.attributes.position, hx = a.x + Math.sin(a.yaw) * .4, hz = a.z + Math.cos(a.yaw) * .4, taut = pl.bound && pl.bound.e === e ? 0 : .3;
  for (let i = 0; i < 4; i++) { const u = i / 3; P.setXYZ(i, hx + (x - hx) * u, 1.15 + (y - 1.15) * u - Math.sin(u * Math.PI) * taut + (taut ? 0 : Math.sin(time * 40 + i) * .03), hz + (z - hz) * u); } P.needsUpdate = true; e.wl.visible = true;
}
function binderAI(e, dt, d, ax, az) {
  const a = e.a; let vx = 0, vz = 0;
  if (pl.bound && pl.bound.e === e) { faceTo(a, pa.x, pa.z, dt, 6); a.seize = .35; if (d < 7) { vx = -ax * e.spd * .45; vz = -az * e.spd * .45; } pl.bound.L = Math.max(2.2, pl.bound.L - dt * .7); return [vx, vz]; } // it leans back on the wire and reels you in
  if (e.st === 'chase') {
    if (d < 4) { vx = -ax * e.spd; vz = -az * e.spd; } else if (d > 7.5) { vx = ax * e.spd; vz = az * e.spd; } else { vx = -az * e.strafe * e.spd * .55; vz = ax * e.strafe * e.spd * .55; }
    if (Math.abs(a.x) > HN - 1.2 || Math.abs(a.z) > HN - 1.2) e.strafe *= -1;
    if (e.cd <= 0 && d < 8.5 && !pl.bound && canAtk(e) && !ents.some(o => o !== e && o.t === 'y' && (o.st === 'wind' || o.st === 'cast'))) { e.st = 'wind'; e.stT = e.wT = .85; e.ldx = ax; e.ldz = az; a.slots = []; a.play('lob', { speed: .85 }); S.windup('v', .85); e.tm = lungeMark(scene, 8.5, .45); lungeMarkSet(e.tm, a.x, a.z, ax, az, 0); }
  } else if (e.st === 'wind') { if (e.stT > .25) { e.ldx = ax; e.ldz = az; faceTo(a, pa.x, pa.z, dt, 8); } a.seize = Math.min(.5, a.seize + dt * 2); if (e.tm) lungeMarkSet(e.tm, a.x, a.z, e.ldx, e.ldz, 1 - Math.max(0, e.stT) / e.wT);
    if (e.stT <= 0) { e.st = 'cast'; e.wd = .3; e.stT = .6; S.shot(); A.tone(1400, .25, 'sawtooth', .015, 2400); } }
  else if (e.st === 'cast') { // the wire goes out along the line, fast, and catches whatever is in it
    e.wd = Math.min(8.5, e.wd + dt * 17); const tx = a.x + e.ldx * e.wd, tz = a.z + e.ldz * e.wd; wireLine(e, tx, 1.05, tz);
    const px = pa.x - a.x, pz = pa.z - a.z, along = px * e.ldx + pz * e.ldz, off = Math.abs(px * e.ldz - pz * e.ldx);
    if (along > 0 && along < e.wd && off < .55 && pa.dashT <= 0 && pl.inv <= 0) { bind(e, Math.max(2.6, along)); e.st = 'chase'; e.cd = 5; return [0, 0]; }
    if (e.wd >= 8.5 || e.stT <= 0 || !clearAt(room, tx, tz, .05)) { e.st = 'rec'; e.stT = .7; e.cd = 2.6 + Math.random(); if (e.wl) e.wl.visible = false; } }
  else if (e.st === 'rec' && e.stT <= 0) e.st = 'chase';
  if (e.st !== 'wind') a.seize = Math.max(0, a.seize - dt * 2);
  return [vx, vz];
}
function bind(e, L) {
  pl.bound = { e, L, t: 3.8, tug: 0, dl: 0 }; hurtPlayer(e.dmg, 'a Wirebinder'); S.zap(1); addShake(.1); burst(pa.x, 1.1, pa.z, 14, C_TEAL, 2, 1.5, .5);
  texts.push({ x: pa.x, y: 2.6, z: pa.z, t: 1.2, s: 'bound', c: '#3fd6c8', big: true }); verse('l_wires'); bark('binder', .7);
}
function unbind(how) {
  const B = pl.bound; if (!B) return; pl.bound = null; if (B.e && B.e.wl) B.e.wl.visible = false;
  if (how !== 'slack') { S.crack(); burst(pa.x, 1.1, pa.z, 16, C_TEAL, 3, 1.5, .5); texts.push({ x: pa.x, y: 2.4, z: pa.z, t: 1, s: 'the wire snaps', c: '#3fd6c8', big: false }); bark('wire_snap', .4); }
  if (how === 'dash' && B.e && !B.e.dying) { B.e.stun = Math.max(B.e.stun, 1.1); B.e.a.slots = []; B.e.a.play('stagger', { snap: true }); }
}
function boundFrame(dt) {
  const B = pl.bound; if (!B) return; const e = B.e; B.t -= dt;
  if (!e || e.dying || !ents.includes(e) || B.t <= 0 || state !== 'play') { unbind(B.t <= 0 ? 'slack' : 'snap'); return; }
  const a = e.a, dx = pa.x - a.x, dz = pa.z - a.z, d = Math.hypot(dx, dz) || 1;
  if (d > B.L) { pa.x = a.x + dx / d * B.L; pa.z = a.z + dz / d * B.L; if (pa.dashT > 0 && !B.dl) { B.dl = 1; B.tug++; S.crack(); addShake(.08); burst(pa.x, 1, pa.z, 8, C_TEAL, 2, 1, .4); if (B.tug >= 2) { unbind('dash'); return; } } }
  if (pa.dashT <= 0) B.dl = 0; wireLine(e, pa.x, 1.1, pa.z);
}
// the glaze sets on you; every swing or dash knocks some of it off
function struggleGlaze(k) {
  if (!(pl.glz > 0)) return; pl.glz -= k; shards(pa.x, 1, pa.z, 2, 1.5);
  if (pl.glz <= 0) { pl.glz = 0; burst(pa.x, 1, pa.z, 18, [.92, .9, .86], 2.5, 1.5, .5); S.crack(); texts.push({ x: pa.x, y: 2.5, z: pa.z, t: 1, s: 'glaze broken off', c: '#e6e0c8', big: false }); verse('l_break'); bark('glaze_off', .35); }
}
// WHAT THEY TAKE: porcelain hands out of the walls
let handMat = null;
function spawnHand(T) {
  let best = null; for (let i = 0; i < 12; i++) { const an = Math.random() * 6.283, sx = Math.sin(an), sz = Math.cos(an); let r = .5; while (r < 9 && clearAt(room, pa.x + sx * r, pa.z + sz * r, .1)) r += .25; if (r >= 9 || r < 1.6) continue; if (!best || r < best.r) best = { r, sx, sz }; }
  if (!best || best.r > 6.5) return;
  const wx = pa.x + best.sx * (best.r - .2), wz = pa.z + best.sz * (best.r - .2), dx = -best.sx, dz = -best.sz, reach = Math.min(3.1, best.r + .5);
  if (!handMat) handMat = surfMat(envU(), [.9, .88, .84]);
  const g = new THREE.Group(); g.position.set(wx, 0, wz); g.rotation.y = Math.atan2(dx, dz); const arm = new THREE.Group(); arm.position.y = .95; g.add(arm);
  const fore = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.1, .13, 1, 8), 9), handMat); fore.rotation.x = Math.PI / 2; fore.position.z = .5; arm.add(fore);
  const palm = new THREE.Mesh(attrs(new THREE.BoxGeometry(.3, .09, .28), 9), handMat); palm.position.z = 1.08; arm.add(palm);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.028, .034, .28, 5), 9), handMat); f.rotation.x = Math.PI / 2 + .25; f.position.set(-.11 + i * .073, -.03, 1.33); arm.add(f); }
  const th = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.03, .036, .22, 5), 9), handMat); th.rotation.set(Math.PI / 2, 0, -.9); th.position.set(.17, 0, 1.12); arm.add(th);
  arm.scale.set(1, 1, .01); arm.visible = false; scene.add(g); const mk = lungeMark(scene, reach, .9); lungeMarkSet(mk, wx, wz, dx, dz, 0);
  T.objs.push(g, mk); T.H.push({ g, arm, mk, wx, wz, dx, dz, reach, t: 0, st: 0, ext: 0, took: 0 }); burst(wx, .9, wz, 8, C_DUST, 1.5, 1, .5); S.crack();
}
function handFrame(T, h, dt, fight) {
  h.t += dt;
  if (h.st === 0) { lungeMarkSet(h.mk, h.wx, h.wz, h.dx, h.dz, Math.min(1, h.t / .9)); if (Math.random() < dt * 20) burst(h.wx, rnd(.3, 1.6), h.wz, 1, C_DUST, .6, .6, .3);
    if (h.t >= .9) { h.st = 1; h.t = 0; h.mk.visible = false; h.arm.visible = true; A.tone(160, .2, 'square', .03, 60); } }
  else if (h.st === 1) { h.ext = Math.min(1, h.t / .16); h.arm.scale.z = h.ext * h.reach / 1.4;
    if (h.ext > .6 && !h.hitP) { const px = pa.x - h.wx, pz = pa.z - h.wz, along = px * h.dx + pz * h.dz, off = Math.abs(px * h.dz - pz * h.dx);
      if (along > 0 && along < h.reach * h.ext + .3 && off < .55 && pa.dashT <= 0 && pl.inv <= 0) { h.hitP = 1; const take = Math.min(run.embers, 3 + Math.floor(run.room / 3)); run.embers -= take; h.took = take; hurtPlayer(4 + run.room * .4, 'a hand from the wall'); pl.glz = Math.max(pl.glz, .6);
        texts.push({ x: pa.x, y: 2.6, z: pa.z, t: 1.3, s: take ? `-${take} glints · taken` : 'grabbed', c: '#e6e0c8', big: true }); addShake(.08); } }
    if (h.ext >= 1) { h.st = 2; h.t = 0; } }
  else if (h.st === 2) { const hold = fight ? 1.5 : .3; if (h.t > hold) { h.ext -= dt / .6; h.arm.scale.z = Math.max(.01, h.ext) * h.reach / 1.4;
      if (h.ext <= 0) { h.gone = true; scene.remove(h.g); scene.remove(h.mk); if (h.took) texts.push({ x: h.wx, y: 1.6, z: h.wz, t: 1.2, s: `${h.took} glints, into the wall`, c: '#8c8896', big: false }); } } }
}
function breakHand(T, h) {
  h.gone = true; const L = h.reach * h.ext * .7, x = h.wx + h.dx * L, z = h.wz + h.dz * L; scene.remove(h.g); scene.remove(h.mk); shards(x, .95, z, 14, 3); burst(x, .95, z, 24, [.92, .9, .86], 2.5, 2, .6); S.shatter(); hitstop = Math.max(hitstop, .05); T.broke++;
  const back = h.took ? h.took * 2 : 1; run.embers += back; texts.push({ x, y: 2.2, z, t: 1.2, s: h.took ? `+${back} glints · given back` : '+1 glint', c: '#3fd6c8', big: !!h.took });
}
// a beacon, lit: the Static see it from the Saltreach, and something comes over the wall into the next room
function lightSignal(H) {
  H.st = 1; H.fire.visible = true; run.signal = run.room; S.reward('mend'); A.music.stinger(1.4); addShake(.12); burst(H.x, 1.8, H.z, 50, [1, .65, .3], 3, 3, 1); burst(H.x, 1.8, H.z, 20, C_TEAL, 2, 3, 1);
  if (room.lights) room.lights.push({ x: H.x, y: 2.4, z: H.z, r: 8, c: new THREE.Color(0xff9a3a).multiplyScalar(1.6), fl: 1, ph: 3 }); bark('signal');
  happenDone(4, 'BURNING SIGNAL BRIGHT', 'The beacon catches. Far off, out on the Saltreach, a second fire answers it. They have seen you. +4 glints, and something is coming in the next room.'); H.st = 1;
}
function signalDrop() {
  if (!run.signal || run.signal >= run.room || run.signalPaid || run.reward === 'rest') return; run.signalPaid = 1;
  const [x, z] = freeSpot(pa.x + 1.5, pa.z - 1.5, .8); burst(x, 3, z, 30, C_TEAL, 2, 3, 1);
  spawnPick('balm', x, z, { col: '#3fd6c8', on: () => { pl.hp = Math.min(pl.maxhp, pl.hp + 30); run.embers += 10; S.reward('mend'); texts.push({ x: pa.x, y: 2.4, z: pa.z, t: 1.2, s: '+30 HP · +10 glints · from the Static', c: '#3fd6c8', big: true }); } });
  setTimeout(() => { if (state === 'play') showBanner('', 'Calder, on the radio: "We saw your fire. Something\'s coming over the wall for you. Catch."'); }, 2200);
}
// FRIEND OR FOE: after a quiet room, somebody in your coat. Its hands are white
function foeFrame(H, dt) {
  if (H.st === 0 && room.calm && clearT < 0 && pl) { const bx = pa.x - Math.sin(pa.yaw) * 4, bz = pa.z - Math.cos(pa.yaw) * 4, [x, z] = freeSpot(clamp(bx, -HN + 2, HN - 2), clamp(bz, -HN + 2, HN - 2.5), .9);
    const e = mkEnemy('o', x, z); e.st = 'intro'; e.stT = 2.4; e.maxhp = e.hp = 130 + run.room * 14; e.dmg = 9 + run.room * .9; e.a.yaw = Math.atan2(pa.x - x, pa.z - z); ents.push(e); H.e = e; H.st = 1; H.x = x; H.z = z;
    burst(x, 1, z, 26, [.92, .9, .86], 2, 2, .8); showBanner('FRIEND OR FOE?', 'Somebody behind you, in your coat, with your torch. You look down at its hands. They are white.'); A.tone(330, 1.6, 'sine', .03, 160); verse('l_foe'); bark('foe_see', 1); }
  else if (H.st === 1 && H.e && H.e.st === 'intro') { H.e.a.seize = .3; faceTo(H.e.a, pa.x, pa.z, dt, 4); if (H.e.stT <= 0) { H.e.st = 'chase'; H.e.cd = .4; S.windup('f', .4); } }
}
function foeAI(e, dt, d, ax, az) {
  const a = e.a; let vx = 0, vz = 0; e.evCd = (e.evCd ?? 1) - dt; e.dCd = (e.dCd ?? 2) - dt;
  if (e.st === 'dash') { vx = e.ldx * 12; vz = e.ldz * 12; if (Math.random() < .6) burst(a.x, .3, a.z, 1, [.92, .9, .86], 1, .6, .3); if (e.stT <= 0) { e.st = 'chase'; } return [vx, vz]; }
  if (e.st === 'chase') {
    if (pl.atkT > 0 && d < 2.6 && e.evCd <= 0) { e.evCd = 2.4; e.st = 'dash'; e.stT = .2; e.ldx = -az * e.strafe; e.ldz = ax * e.strafe; e.strafe *= -1; a.slots = []; if (a.dash) a.dash(); return [0, 0]; } // it knows your swing: it steps out of it the way you would
    if (d > 5 && e.dCd <= 0) { e.dCd = 3; e.st = 'dash'; e.stT = .25; e.ldx = ax; e.ldz = az; if (a.dash) a.dash(); return [0, 0]; }
    if (d > 1.6) { vx = ax * e.spd; vz = az * e.spd; } else faceTo(a, pa.x, pa.z, dt);
    if (d < 2.3 && e.cd <= 0) { e.st = 'wind'; e.cn = 0; e.stT = e.wT = .42; a.slots = []; a.play('slash1', { snap: true, speed: .7 }); S.windup('f', .42); e.tm = chopMark(scene, a.x, a.z, a.yaw, 1.8); } }
  else if (e.st === 'wind') { faceTo(a, pa.x, pa.z, dt, 6); if (e.tm) chopMarkSet(e.tm, a.x, a.z, a.yaw, 1 - Math.max(0, e.stT) / e.wT);
    if (e.stT <= 0) { if (d < 1.9 && Math.abs(wrapA(Math.atan2(pa.x - a.x, pa.z - a.z) - a.yaw)) < 1.3) hurtPlayer(e.dmg * (e.cn === 2 ? 1.4 : 1), 'your own echo'); dropTm(e); burst(a.x + Math.sin(a.yaw) * 1, .9, a.z + Math.cos(a.yaw) * 1, 10, [.92, .9, .86], 2, 1.2, .4); e.cn++;
      if (e.cn < 3) { e.st = 'wind'; e.stT = e.wT = e.cn === 2 ? .5 : .3; a.slots = []; a.play(e.cn === 2 ? 'hammer' : 'slash2', { snap: true, speed: e.cn === 2 ? .6 : .8 }); S.windup('f', e.wT); e.tm = chopMark(scene, a.x, a.z, a.yaw, e.cn === 2 ? 2.1 : 1.8, e.cn === 2 ? 2.4 : undefined); vx = Math.sin(a.yaw) * 2.5; vz = Math.cos(a.yaw) * 2.5; }
      else { e.st = 'rec'; e.stT = .9; e.cd = 1.5; } } }
  else if (e.st === 'rec' && e.stT <= 0) e.st = 'chase';
  return [vx, vz];
}
function foeDown(e) {
  if (!happen || happen.k !== 'foe' || happen.st === 9) return; shards(e.a.x, 1, e.a.z, 28, 4); burst(e.a.x, 1, e.a.z, 40, [.92, .9, .86], 3, 3, 1); S.shatter(); pl.hp = Math.min(pl.maxhp, pl.hp + 20); bark('foe_down', 1);
  happenDone(20, 'NOT MY HANDS', 'It comes apart like the rest of them, and there is nothing under the glaze at all. You look at your own hands. Your colour. +20 glints, +20 HP.');
}
// the set pieces you break with the torch: the bricked kiln and the stone with Ode's name on it
const PETITIONS = ['Petition to take the bell off Lantern Row. It rings at night and the children hum along wrong.', 'Petition for my brother, glazed at the Stair. He was only singing. Please let him come home, even quiet.', 'Petition that the Honoured Garden be opened on feast days, so we can see their faces again.', 'Petition to keep one lamp lit on the north wall. Just one. So the ones outside know where the city is.', 'We the undersigned are content. We are content. We are content. Please.'];
function strikeSetPiece(H) {
  H.hits++; S.crack(); addShake(.06); shards(pa.x + Math.sin(pa.yaw) * .9, 1, pa.z + Math.cos(pa.yaw) * .9, 5, 2);
  if (H.k === 'kilndoor') { H.door.rotation.z = (H.hits % 2 ? .08 : -.08) * H.hits; burst(H.dx, .6, H.dz, 10, [1, .6, .3], 2, 1.5, .4);
    if (H.hits >= 3) { H.door.visible = false; burst(H.dx, .6, H.dz, 40, [1, .65, .35], 3, 2.5, .8); wakeGhost(H.dx, H.dz + .6, false); S.reward('mend'); save.woken = (save.woken || 0) + 1; store(); bark('kilndoor');
      happenDone(12, 'KNOCKING', 'The door gives. Somebody half-glazed crawls out into the air, coughing, and laughs at the sound of it. "Glaze my throat and steal the sound? Not mine. Not today." +12 glints'); } }
  else if (H.k === 'namestone') { H.g.rotation.z = (H.hits % 2 ? .05 : -.05);
    if (H.hits >= 3) { H.g.visible = false; shards(H.x, .8, H.z, 22, 3.5); burst(H.x, .8, H.z, 40, C_INK, 3, 3, .9); S.shatter(); pl.maxhp += 10; pl.hp = Math.min(pl.maxhp, pl.hp + 10); bark('namestone_break');
      happenDone(0, 'NOT KEPT', 'The stone with your name on it comes apart in your hands. +10 max HP this run. Nobody will keep you.'); } }
}
function snuffCandle(m) { // a struck candle goes out; the mourner lifts its head
  m.lit = 0; m.fl.visible = false; burst(m.cx, 1.3, m.cz, 14, [.5, .45, .55], .8, 1.5, .9); S.crack(); m.g.children[2].position.z = .1; m.g.children[2].position.y = 1.34;
  const left = trouble.M.filter(x => x.lit).length; texts.push({ x: m.cx, y: 2, z: m.cz, t: 1.2, s: left ? left + ' still lit' : 'the vigil is broken', c: '#c9a8ff', big: !left });
  if (!left) { S.ring(); addShake(.1); burst(pa.x, 1, pa.z, 20, C_TEAL, 2.5, 2, .6); stamp('The vigil is broken'); trouble.lines.forEach(l => l.visible = false); bark('t_vigil_out', 1); } }
function clearTrouble() { if (trouble) for (const o of trouble.objs) scene.remove(o); trouble = null; if (pl) pl.lampOn = false; }
function setTrouble() {
  clearTrouble(); const d = spec().d || 1, force = window.__trouble;
  if (!force && (save.runs < 1 || run.reward === 'rest' || run.ch === 'warden' || (run.room === 1 && run.ch === 'street') || Math.random() > .62)) return;
  const W = { bell: d === 3 ? 3 : 1, dark: d === 1 ? 0 : [4, 6, 8].includes(d) ? 2 : 1, tide: d >= 2 ? 1.2 : 0, kites: d >= 2 ? 1 : 0, lamp: 1.2, drill: 1.2, firing: d === 6 ? 3 : 0, vigil: d === 7 ? 3 : 0, session: d === 8 ? 3 : 0, hands: d >= 2 ? 1.1 : 0, lullaby: d >= 3 ? 1 : 0 }; // the inner city has its own trouble in each district delete W[run.lastTrouble]; if (d === 3 && save.guards && save.guards.e) delete W.bell; // Vell is silent: nobody rings the hour
  let k = force, r = Math.random() * Object.values(W).reduce((a, b) => a + b, 0); if (!k) for (const [n, w] of Object.entries(W)) { r -= w; if (r <= 0) { k = n; break; } } if (!TROUBLES[k]) return;
  const T = trouble = { k, objs: [], ann: .5, t: 0 }; run.lastTrouble = k; (run.trbSeen = run.trbSeen || []).push(k); bark('t_' + k, .6); const add = o => { scene.add(o); T.objs.push(o); return o; };
  if (k === 'bell') { const [x, z] = freeSpot(rnd(-2, 2), rnd(-3, 1), 1.2); T.x = x; T.z = z; T.cd = 5; T.mark = slamMark(scene, x, z, 1.3); T.objs.push(T.mark); T.mark.material.opacity = 0; T.mark.userData.lip.material.opacity = .18; }
  else if (k === 'dark') { startDark(3); bfx.dark.torch = 1; bfx.dark.ta = .88; bfx.dark.P[0].rim.visible = false; }
  else if (k === 'tide') { T.R = 17; const m = new THREE.Mesh(new THREE.RingGeometry(1, 4, 72, 1), basic(0x4a1c8a, .5)); m.rotation.x = -Math.PI / 2; m.position.y = .045; m.renderOrder = 1; add(m); T.m = m; T.rim = add(soundRing(scene, 'hum', 0, 0)); T.tick = 0; }
  else if (k === 'kites') { if (waves[0]) waves[0].push('w'); if (waves[1]) waves[1].push('w'); }
  else if (k === 'firing') { T.cd = 3.5; T.n = 0; }
  else if (k === 'hands') { T.H = []; T.cd = 2.5; T.broke = 0; }
  else if (k === 'lullaby') { T.dz = 0; T.ph = 0; T.act = 0; T.nods = 0; T.ring = add(flat(ringGeo, basic(0xb08aff, 0, true), 0, 0, 1)); T.veil = add(flat(discGeo, basic(0x2a1650, 0), 0, 0, 1)); T.veil.renderOrder = 2; }
  else if (k === 'vigil') { T.M = []; const spots = [[-6, -5], [6, -5], [-6, 5], [6, 5]].map(([x, z]) => freeSpot(x + rnd(-1, 1), z + rnd(-1, 1), 1));
    for (const [x, z] of spots) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); const porc = surfMat(envU(), [.86, .84, .8]), cloth = surfMat(envU(), [.3, .28, .36]);
      const part = (geo, mat, px, py, pz) => { const o = new THREE.Mesh(attrs(geo, 9), mat); o.position.set(px, py, pz); g.add(o); return o; };
      part(new THREE.ConeGeometry(.34, .75, 10), cloth, 0, .38, 0); part(new THREE.CylinderGeometry(.17, .26, .5, 10), cloth, 0, .95, .04).rotation.x = .35; part(new THREE.SphereGeometry(.15, 12, 10), porc, 0, 1.28, .2); // knelt, head bowed
      for (const sx of [-.1, .1]) part(new THREE.CylinderGeometry(.04, .045, .34, 6), porc, sx, .98, .3).rotation.x = 1.25;
      part(new THREE.CylinderGeometry(.035, .04, .2, 8), surfMat(envU(), [.9, .86, .7]), 0, 1.12, .5); const fl = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), basic(0xb27bff, .95, true)); fl.position.set(0, 1.27, .5); fl.scale.y = 1.8; g.add(fl);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), basic(0xa24cff, .18, true)); halo.position.copy(fl.position); g.add(halo);
      g.scale.setScalar(1.3); add(g); room.pillars.push({ x, z, r: .5 }); if (room.lights) room.lights.push({ x, y: 1.3, z, r: 3.5, c: new THREE.Color(0xa24cff).multiplyScalar(.8), fl: 1, ph: x });
      T.M.push({ g, fl, halo, x, z, lit: 1, cx: x + Math.sin(g.rotation.y) * .65, cz: z + Math.cos(g.rotation.y) * .65 }); }
    T.lines = T.M.map(() => add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xb08aff, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })))); T.lines.forEach(l => l.frustumCulled = false); }
  else if (k === 'session') { T.cd = 4; T.seats = []; for (let i = 0; i < 6; i++) { const side = i % 3, x = side === 0 ? rnd(-6, 6) : (side === 1 ? -HN + .6 : HN - .6), z = side === 0 ? -HN + .6 : rnd(-6, 5); T.seats.push([x, z]); } }
  else if (k === 'lamp') { const [x, z] = freeSpot(rnd(-3, 3), rnd(-2, 3), 1.3), g = new THREE.Group(); g.position.set(x, 0, z); T.x = x; T.z = z; T.r = 3.3;
    const part = (geo, mat, y) => { const o = new THREE.Mesh(geo, mat); o.position.y = y; g.add(o); return o; }, iron = surfMat(envU(), [.2, .2, .22]);
    part(attrs(new THREE.CylinderGeometry(.05, .08, 1.9, 8), 11), iron, .95); part(attrs(new THREE.CylinderGeometry(.2, .14, .08, 8), 11), iron, 1.93); part(attrs(new THREE.ConeGeometry(.22, .16, 8), 11), iron, 2.4);
    for (let i = 0; i < 4; i++) { const b = part(attrs(new THREE.CylinderGeometry(.012, .012, .4, 4), 11), iron, 2.16); b.position.x = Math.cos(i * 1.571) * .16; b.position.z = Math.sin(i * 1.571) * .16; }
    T.fl = part(new THREE.SphereGeometry(.09, 8, 6), basic(0x9ff5ea, 1, true), 2.14); part(new THREE.SphereGeometry(.5, 10, 8), basic(0x3fd6c8, .16, true), 2.14); add(g);
    T.pool = add(flat(discGeo, basic(0x3fd6c8, .07, true), x, z, T.r)); T.ring = add(flat(ringGeo, basic(0x3fd6c8, .55, true), x, z, T.r)); room.pillars.push({ x, z, r: .22 }); if (room.lights) room.lights.push({ x, y: 2.1, z, r: 6, c: new THREE.Color(0x3fd6c8).multiplyScalar(1.3), fl: 1, ph: 0 }); }
}
function troubleFrame(dt, playing) {
  const T = trouble; if (!T || !playing) return; const fight = !door && (ents.some(e => !e.dying) || tele.length > 0 || waveI < waves.length);
  if (T.ann > 0 && !arrive && !sceneT && !talk) { T.ann -= dt; if (T.ann <= 0) { showBanner(TROUBLES[T.k][0], TROUBLES[T.k][1]); S.tollWarn(.6); const V = { dark: 'k_bolt', hands: 'k_walls', lullaby: 'k_drift', lamp: 'k_crack', session: 'l_seven' }[T.k]; if (V) verse(V); } }
  if (T.k === 'bell') { const sc = 1 + (run.room - 1) * .16; if (fight) T.cd -= dt; const w = fight && T.cd < 1.2 ? 1 - Math.max(0, T.cd) / 1.2 : 0; if (fight && T.cd < 1.2 && T.cd + dt >= 1.2) S.tollWarn(1.1);
    slamMarkSet(T.mark, w); T.mark.material.opacity = w * .3; T.mark.userData.lip.material.opacity = .18 + w * .7;
    if (T.cd <= 0) { T.cd = 7.5; addRing(T.x, T.z, .5, 6.5, 15, 9 * sc, false, 'a tolling bell', 20); S.toll(1.1); addShake(.14); rum(240, .5, .3); burst(T.x, .2, T.z, 16, [.9, .65, .35], 3, 2, .5); } }
  else if (T.k === 'hands') { if (fight) T.cd -= dt; if (T.cd <= 0) { T.cd = Math.max(1.7, 3.3 - run.room * .1); if (T.H.filter(h => !h.gone).length < (run.room >= 7 ? 3 : 2)) spawnHand(T); }
    for (const h of T.H) handFrame(T, h, dt, fight); T.H = T.H.filter(h => !h.gone); }
  else if (T.k === 'lullaby') { T.ph += dt; const swell = fight && T.ph % 9 < 6; if (fight && T.ph % 9 < dt * 1.5) { A.tone(98, 6, 'sine', .022, 110); A.tone(147, 6, 'sine', .012, 165); }
    if (pl.atkT > 0 || pa.dashT > 0) T.act = 0; else T.act += dt;
    if (swell && T.act > .8) T.dz += dt * (.19 + run.room * .008); else T.dz -= dt * (swell ? .05 : .3); if (pl.atkT > 0) T.dz -= dt * .5; T.dz = clamp(T.dz, 0, 1);
    T.ring.position.set(pa.x, .045, pa.z); T.ring.scale.setScalar(3.4 - T.dz * 2.5); T.ring.material.opacity = T.dz * (swell ? .7 : .35); T.veil.position.set(pa.x, .03, pa.z); T.veil.scale.setScalar(3.4 - T.dz * 2.5); T.veil.material.opacity = T.dz * .25;
    if (swell) for (const e of ents) if (!e.dying && e.t === 'f' && e.st === 'chase') e.a.seize = Math.max(e.a.seize, .12 + .1 * Math.sin(time * 2.2)); // they sway with it
    if (T.dz >= 1) { T.dz = .3; T.nods++; pl.glz = Math.max(pl.glz, 1.4); pl.atkCd = Math.max(pl.atkCd, .7); pa.seize = Math.max(pa.seize, .8); texts.push({ x: pa.x, y: 2.6, z: pa.z, t: 1.4, s: 'drifting off…', c: '#c9a8ff', big: true }); addShake(.06); A.tone(220, 1.4, 'sine', .04, 110); bark('t_lullaby_nod', 1); } }
  else if (T.k === 'dark') { const D = bfx.dark; if (D && D.torch) { const p = D.P[0]; p.x = p.tx = pa.x; p.z = p.tz = pa.z; p.r = 3.1 + Math.sin(time * 9) * .08; if (!fight && !D.dying) stopDark(); } }
  else if (T.k === 'tide') { T.R = fight ? Math.max(5.2, T.R - dt * .2) : Math.min(19, T.R + dt * 6); T.m.scale.setScalar(T.R); T.m.material.opacity = .42 + .08 * Math.sin(time * 3); soundRingSet(T.rim, T.R, time, fight ? 1 : .3);
    if (fight && Math.hypot(pa.x, pa.z) > T.R + .1) { T.tick -= dt; if (T.tick <= 0) { T.tick = .7; hurtPlayer(3, 'the rising hush', true); pa.seize = Math.max(pa.seize, .4); } } else T.tick = .25; }
  else if (T.k === 'firing') { // three cracks open near Ode and one under the thickest knot of Stilled; the steam fires all of them
    if (fight) T.cd -= dt; if (T.cd <= 0) { T.cd = Math.max(3.2, 5 - run.room * .12); T.n++; const sc = 1 + (run.room - 1) * .16, live = ents.filter(e => !e.dying && !e.cant && e.t !== 'w' && e.t !== 'v'), pts = [];
      for (let i = 0; i < 3; i++) { const a = rnd(0, 6.283), d = i ? rnd(1.6, 3.4) : rnd(0, .8); pts.push([clamp(pa.x + Math.sin(a) * d, -HN + 1, HN - 1), clamp(pa.z + Math.cos(a) * d, -HN + 1, HN - 1)]); }
      if (live.length) { const e = live[ri(live.length)]; pts.push([e.a.x, e.a.z]); }
      S.hiss(); for (const [x, z] of pts) addZone('disc', x, z, { r: 1.25, t: 1.25, dmg: 9 * sc, src: 'the firing', col: 0xff8a3a, fx: Z => { burst(Z.x, .3, Z.z, 28, [1, .6, .3], 2, 4.5, .8); burst(Z.x, .2, Z.z, 14, C_INK, 2.4, 2, .6); S.hiss();
        if (Math.hypot(pa.x - Z.x, pa.z - Z.z) < Z.r + .2 && pa.dashT <= 0) pl.glz = Math.max(pl.glz, .8);
        for (const e of ents) if (!e.dying && !e.cant && e.st !== 'intro' && Math.hypot(e.a.x - Z.x, e.a.z - Z.z) < Z.r + .3) { hurtEnemy(e, 26 * sc, 0, 0, true); e.stun = Math.max(e.stun, 1); } } }); } }
  else if (T.k === 'vigil') { // while a candle burns, the Stilled are kept: half damage, a thread of violet to the nearest mourner
    const litM = T.M.filter(m => m.lit); T.M.forEach(m => { const k = .85 + .25 * Math.sin(time * 12 + m.x) * Math.sin(time * 4.1); m.fl.scale.set(k, 1.8 * k, k); m.halo.material.opacity = m.lit ? .16 + .06 * Math.sin(time * 3 + m.z) : 0; });
    const live = ents.filter(e => !e.dying && !e.cant && e.t !== 'w'); T.lines.forEach((l, i) => { const e = litM.length ? live[i] : null, m = e ? litM.reduce((a, b) => Math.hypot(b.x - e.a.x, b.z - e.a.z) < Math.hypot(a.x - e.a.x, a.z - e.a.z) ? b : a) : null; l.visible = !!(e && m);
      if (l.visible) { const P = l.geometry.attributes.position; P.setXYZ(0, m.cx, 1.65, m.cz); P.setXYZ(1, e.a.x, 1.2 + Math.sin(time * 7 + i) * .08, e.a.z); P.needsUpdate = true; l.material.opacity = .25 + .15 * Math.sin(time * 6 + i); } });
    if (litM.length) for (const e of live) e.ward = Math.max(e.ward || 0, .2); }
  else if (T.k === 'session') { // a seat at the edge of the room lights; a straight line of hush comes from it through where Ode is standing
    if (fight) T.cd -= dt; if (T.cd <= 0) { const n = run.room >= 8 ? 2 : 1; T.cd = 5.2; S.tollWarn(.8);
      for (let i = 0; i < n; i++) { const [x, z] = T.seats[ri(T.seats.length)], an = Math.atan2(pa.x - x, pa.z - z) + (i ? rnd(-.45, .45) : 0), L = 2 * HN + 6, dx = Math.sin(an), dz = Math.cos(an);
        const m = lungeMark(scene, L, 1.4); m.material.color.setHex(0xb08aff); T.objs.push(m); const sm = sealMark(scene, x, z, .9, 0xa24cff); T.objs.push(sm); (T.beams = T.beams || []).push({ x, z, dx, dz, m, sm, t: 1.4, L }); } }
    const sc = 1 + (run.room - 1) * .16;
    for (const B of T.beams || []) { B.t -= dt; const k = 1 - Math.max(0, B.t) / 1.4; lungeMarkSet(B.m, B.x, B.z, B.dx, B.dz, k); B.m.material.color.setRGB(.6 + k * .4, .45, 1); B.sm.material.opacity = .4 + k * .5;
      if (B.t <= 0 && !B.done) { B.done = 1; addShake(.12); S.toll(.6); for (let q = 0; q < B.L; q += 1.2) burst(B.x + B.dx * q, .4, B.z + B.dz * q, 2, [.75, .55, 1], 1.4, 2.5, .5);
        const off = (px, pz) => { const rx = px - B.x, rz = pz - B.z, along = rx * B.dx + rz * B.dz; return along < 0 ? 99 : Math.abs(rx * B.dz - rz * B.dx); };
        if (off(pa.x, pa.z) < .75 && pa.dashT <= 0) hurtPlayer(12 * sc, 'the council');
        for (const e of ents) { if (e.dying || e.cant || e.st === 'intro' || e.t === 'w') continue; if (off(e.a.x, e.a.z) < .85) { hurtEnemy(e, 24 * sc, B.dx * 3, B.dz * 3, true); e.stun = Math.max(e.stun, .8); } } }
      if (B.t < -.25) { scene.remove(B.m); scene.remove(B.sm); B.gone = 1; } }
    if (T.beams) T.beams = T.beams.filter(B => !B.gone); }
  else if (T.k === 'lamp') { const on = Math.hypot(pa.x - T.x, pa.z - T.z) < T.r; if (on !== pl.lampOn) { pl.lampOn = on; if (on) { S.pickup('scrap'); burst(pa.x, 1, pa.z, 10, C_TEAL, 2, 1.5, .5); } }
    const k = .85 + .2 * Math.sin(time * 14) * Math.sin(time * 5); T.fl.scale.set(k, 1.5 * k, k); T.ring.material.opacity = on ? .85 : .4; T.pool.material.opacity = on ? .13 : .06; }
}
/* ---------- happenings: things that occur in a run because of what Ode has already done. Planned when the run starts,
   each tied to one chamber, never the same set two runs running. ---------- */
let rdtLast = .016;
let happen = null, countT = 0; // countT: while the Spire is counting, the room goes violet and still
const COUNT_GRADE = { sh: [.34, .22, .62], hi: [.78, .7, 1.2], ab: [0.03, 0.015, 0.07], bloom: 1.5 };
// what a district says about what Ode has done to it. Shown on the way into its hall, and the district plays that way too
function worldLine(d) {
  const g = save.guards || {};
  if (d === 3 && g.e) { for (const b of room.bells || []) { b.per *= 1.7; b.t *= 1.7; } return 'The bells hang slack. Nobody has rung them on the count since Vell.'; }
  if (d === 7 && g.m) { for (const gv of room.graves || []) gv.cd += 8; return 'Half the lantern stones are dark. Nobody comes to light them now.'; }
  if (d === 8 && save.wins >= 1) return (save.ends || 0) >= 1 ? 'Seven seats. Someone has turned them all to face the door.' : 'Seven seats. One is in pieces, and nobody has swept it up.';
  if (d === 4 && (save.woken || 0) >= 10) return `The ears in the walls are turning. ${save.woken} woken, and they can hear every one.`;
  if (d === 1 && save.deaths >= 2) return `Someone has chalked a lamp on the wall here. ${save.runs} marks under it.`;
  if (d === 6 && (save.freed || 0) >= 5) return 'Kites on the kiln roofs, warm-eyed, watching you go by. They do not tell.';
  return '';
}
const HOLLIS_LOOKS = () => Math.random() < .4 ? ['"Nothing wrong with you, Ode. Hum."', '"Seven little rules. You knew them all once. You will again."', '"Another echo wearing your coat. How many of you are there now?"', '"Keep your lamp lit, then. I like to know where you are."', '"If you hear anyone, little lamp, it is only me."'][ri(5)]
  : save.charm === 'robe' ? '"That robe was Orsolo\'s. Take it off and I will let you sleep."'
  : (save.ends || 0) >= 1 ? '"You silenced me once. I am still here. So is the hum."'
  : save.guards && save.guards.e && save.guards.m && save.guards.c ? '"My Ringer. My Potter. My Gardener. Three empty seats, little lamp. Sit in one."'
  : save.guards && save.guards.a && Math.random() < .5 ? '"Aurel is deaf now, after all that listening. And still I hear you, little lamp. I always will."'
  : save.guards && save.guards.i && Math.random() < .5 ? '"Ismay taught you seven rules in your sleep, and you broke every one awake. She cried, you know. Teachers do."'
  : save.guards && save.guards.c && Math.random() < .5 ? '"Corra fired every lamp in this city. Then she fired the people. She was so proud of how they shone."'
  : save.guards && save.guards.e && save.guards.m ? '"My Ringer. My Gardener. You are emptying my table, little lamp."'
  : save.guards && save.guards.e ? '"Vell rang for me for forty years. You will not last forty rooms."'
  : save.guards && save.guards.m ? '"Mereth lit a stone for you already. It is waiting."'
  : save.wins >= 1 ? '"You broke my gate. I have had it mended. Come and see."'
  : save.deaths >= 5 ? `"${save.deaths} times I have walked you back. I can do it again."` : '"There you are. Be still."';
function planHappenings() {
  const H = run.happen = [], L = save.last, forced = window.__happen;
  const rooms = []; for (let k = Math.max(1, run.room + 1); k <= ROOMS; k++) if (!ROUTE[k].boss) rooms.push(k);
  if (forced) { forced.forEach(k => H.push({ k, room: rooms[0], ch: 'street' })); return; }
  if (L && !L.won && !L.quit && L.room >= rooms[0] && ROUTE[L.room] && !ROUTE[L.room].boss) H.push({ k: 'fell', room: L.room, ch: L.ch === 'hall' ? 'hall' : 'street', cause: L.cause });
  let pool = []; if (save.runs >= 2) pool.push('procession'); if (save.wins >= 1 || save.deaths >= 3) pool.push('hollis'); if ((save.freed || 0) >= 3) pool.push('kite'); if ((save.woken || 0) >= 6) pool.push('woken'); if ((save.runs || 0) >= 3) pool.push('echo'); if ((save.runs || 0) >= 1) pool.push('lanterns'); if ((save.runs || 0) >= 2) pool.push('hear', 'signal'); if ((save.runs || 0) >= 5) pool.push('foe'); if ((save.runs || 0) >= 1) pool.push('chalk', 'moths', 'rain', 'flowers'); if ((save.runs || 0) >= 2) pool.push('count', 'beam', 'lampwalk'); if ((save.runs || 0) >= 3) pool.push('dare'); if ((save.runs || 0) >= 4) pool.push('mirror'); { const G = save.guards || {}; if (G.e) pool.push('peal'); if (G.m) pool.push('bloom'); if (G.a) pool.push('asleep'); if ((save.ends || 0) >= 1) pool.push('chorus'); } // what Ode changed comes back to help
  const fresh = pool.filter(k => !(save.lastHappen || []).includes(k)); if (fresh.length >= 2) pool = fresh;
  pool.sort(() => Math.random() - .5); const n = Math.min(pool.length, save.runs >= 6 ? 3 : 2), slots = [];
  for (const k of rooms) for (const ch of ['street', 'hall']) if (!(k === rooms[0] && ch === 'street') && !H.some(h => h.room === k && h.ch === ch)) slots.push([k, ch]);
  slots.sort(() => Math.random() - .5); for (let i = 0; i < n && i < slots.length; i++) H.push({ k: pool[i], room: slots[i][0], ch: slots[i][1] });
  // the inner city has a moment of its own in each district, more often than not
  const DSP = { 6: 'kilndoor', 7: 'namestone', 8: 'petition' };
  if (save.runs >= 1) for (const k of rooms) { const d = ROUTE[k].d, key = DSP[d]; if (!key || Math.random() > .6) continue; const ch = !H.some(h => h.room === k && h.ch === 'street') ? 'street' : !H.some(h => h.room === k && h.ch === 'hall') ? 'hall' : null; if (ch) H.push({ k: key, room: k, ch }); }
}
function clearHappen() { countT = 0; if (happen) { for (const o of happen.objs) scene.remove(o); if (happen.kite) scene.remove(happen.kite.group), happen.kite.shadowMesh && scene.remove(happen.kite.shadowMesh); } happen = null; }
function setHappen() {
  clearHappen(); if (!run.happen || run.reward === 'rest') return;
  const h = run.happen.find(h => !h.done && h.room === run.room && h.ch === run.ch); if (!h) return;
  happen = { h, k: h.k, t: 0, objs: [], st: 0 };
  if (h.k === 'fell') { // where the last Ode fell: a guttered torch, a letter, and a wick still lit
    const [x, z] = freeSpot(rnd(-5, 5), rnd(-5, 2), 1), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rnd(0, 6);
    const wood = surfMat(envU(), [.3, .2, .13]), paper = surfMat(envU(), [.82, .78, .66]);
    const tq = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.03, .035, 1.1, 6), 10), wood); tq.rotation.z = Math.PI / 2 - .06; tq.position.y = .05; g.add(tq);
    const hd = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.06, .05, .16, 8), 11), surfMat(envU(), [.15, .14, .14])); hd.rotation.z = Math.PI / 2; hd.position.set(.6, .06, 0); g.add(hd);
    const lt = new THREE.Mesh(attrs(new THREE.PlaneGeometry(.22, .3), 2), paper); lt.rotation.x = -Math.PI / 2; lt.rotation.z = .5; lt.position.set(-.1, .02, .3); g.add(lt);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), basic(0x9ff5ea, 1, true)); fl.position.set(.7, .12, 0); g.add(fl); happen.fl = fl;
    scene.add(g); happen.objs.push(g, flat(ringGeo, basic(0x3fd6c8, .5, true), x, z, .8)); happen.x = x; happen.z = z;
  }
  else if (h.k === 'hear') { // somebody hidden in the room, humming the wrong notes so they stay awake
    let b = (room.breaks || []).filter(b => !b.gone && Math.hypot(b.x, b.z - 6) > 4).sort(() => Math.random() - .5)[0];
    if (!b) { const [x, z] = floorPt(2.5, .8), o = new THREE.Group(); o.position.set(x, 0, z); const wood = surfMat(envU(), [.36, .26, .17]), band = surfMat(envU(), [.2, .2, .22]);
      const bar = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.34, .3, .8, 12), 10), wood); bar.position.y = .4; o.add(bar); for (const y of [.15, .65]) { const r = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.35, .35, .05, 12), 11), band); r.position.y = y; o.add(r); }
      (roomG || scene).add(o); const pil = { x, z, r: .38 }; room.pillars.push(pil); b = { x, z, r: .4, o, pil }; (room.breaks = room.breaks || []).push(b); }
    const rip = flat(ringGeo, basic(0x3fd6c8, 0, true), b.x, b.z, .5); happen.objs.push(rip); Object.assign(happen, { b, rip, x: b.x, z: b.z, cd: 1, rt: 9 }); }
  else if (h.k === 'signal') { // an old beacon, cold. The Static would see it from the Saltreach
    const [x, z] = freeSpot(rnd(-1, 1) * (HN - 3), rnd(-HN + 3, -2), 1.2), g = new THREE.Group(); g.position.set(x, 0, z); const iron = surfMat(envU(), [.2, .2, .22]), coal = surfMat(envU(), [.12, .1, .1]);
    for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.04, .05, 1.5, 6), 11), iron); const an = i * 2.094; l.position.set(Math.cos(an) * .32, .7, Math.sin(an) * .32); l.rotation.set(Math.sin(an) * .22, 0, -Math.cos(an) * .22); g.add(l); }
    const bowl = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.5, .28, .3, 14, 1, true), 11), iron); bowl.position.y = 1.45; g.add(bowl); const c = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.45, .45, .08, 14), 10), coal); c.position.y = 1.5; g.add(c);
    const fire = new THREE.Group(); fire.position.y = 1.55; fire.visible = false; g.add(fire); const f1 = new THREE.Mesh(new THREE.ConeGeometry(.42, 1.6, 10, 1, true), basic(0xff9a3a, .8, true)); f1.position.y = .75; const f2 = new THREE.Mesh(new THREE.ConeGeometry(.24, 1.1, 8, 1, true), basic(0x9ff5ea, .9, true)); f2.position.y = .5; fire.add(f1, f2);
    scene.add(g); happen.objs.push(g, flat(ringGeo, basic(0xff9a3a, .35, true), x, z, 1.1)); room.pillars.push({ x, z, r: .45 }); Object.assign(happen, { x, z, g, fire, f1, f2 }); }
  else if (h.k === 'kilndoor') { // a small kiln, bricked up, with an iron door. Somebody is knocking on the inside
    const [x, z] = freeSpot(rnd(-5, 5), rnd(-6, -1), 1.6), g = new THREE.Group(); g.position.set(x, 0, z); const clay = surfMat(envU(), [.56, .34, .22]), iron = surfMat(envU(), [.2, .2, .22]);
    const dome = new THREE.Mesh(attrs(new THREE.SphereGeometry(1.1, 20, 10, 0, 6.283, 0, 1.57), 9), clay); dome.scale.y = 1.2; g.add(dome);
    const door = new THREE.Mesh(attrs(new THREE.BoxGeometry(.7, .9, .12), 11), iron); door.position.set(0, .45, 1.05); g.add(door);
    for (const y of [.2, .7]) { const bar = new THREE.Mesh(attrs(new THREE.BoxGeometry(.8, .07, .05), 11), iron); bar.position.set(0, y, 1.13); g.add(bar); }
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(.7, .06), basic(0xff8a3a, .8, true)); glow.position.set(0, .02, 1.13); g.add(glow);
    scene.add(g); happen.objs.push(g); room.pillars.push({ x, z, r: 1.05 }); Object.assign(happen, { x, z, door, g, dx: x, dz: z + 1.1, hits: 0, knock: 1.5 });
    if (room.lights) room.lights.push({ x, y: .5, z: z + 1.3, r: 3, c: new THREE.Color(0xff7a3a).multiplyScalar(.8), fl: 1, ph: 2 });
  }
  else if (h.k === 'namestone') { // one of the lit stones has Ode's name on it
    const [x, z] = freeSpot(rnd(-4, 4), rnd(-5, 2), 1.2), g = new THREE.Group(); g.position.set(x, 0, z); const pale = surfMat(envU(), [.82, .8, .76]);
    const st = new THREE.Mesh(attrs(new THREE.BoxGeometry(.7, 1.1, .16), 9), pale); st.position.y = .55; g.add(st); const top = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.35, .35, .16, 16, 1, false, 0, Math.PI), 9), pale); top.rotation.set(Math.PI / 2, 0, Math.PI / 2); top.position.y = 1.1; g.add(top);
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160; const q = cv.getContext('2d'); q.fillStyle = '#c9a8ff'; q.textAlign = 'center'; q.font = '900 34px serif'; q.fillText('ODE', 64, 52); q.font = 'italic 17px serif'; q.fillText('honoured', 64, 88); q.fillText('kept', 64, 112);
    const txt = new THREE.Mesh(new THREE.PlaneGeometry(.6, .75), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); txt.position.set(0, .6, .085); g.add(txt);
    const pool0 = flat(discGeo, basic(0xa24cff, .2, true), x, z + .7, .8); scene.add(g); happen.objs.push(g, pool0); room.pillars.push({ x, z, r: .4 }); Object.assign(happen, { x, z, g, txt, pool0, hits: 0 });
    if (room.lights) room.lights.push({ x, y: 1, z: z + .5, r: 3, c: new THREE.Color(0xa24cff).multiplyScalar(.9), fl: 1, ph: 1 });
  }
  else if (h.k === 'petition') { // a lectern with a petition on it, signed by more names than fit on the page
    const [x, z] = freeSpot(rnd(-4, 4), rnd(-2, 4), 1), g = new THREE.Group(); g.position.set(x, 0, z); const wood = surfMat(envU(), [.33, .24, .17]), paper = surfMat(envU(), [.88, .85, .74]);
    const post = new THREE.Mesh(attrs(new THREE.BoxGeometry(.18, 1.05, .18), 10), wood); post.position.y = .52; g.add(post); const deskT = new THREE.Mesh(attrs(new THREE.BoxGeometry(.7, .06, .5), 10), wood); deskT.position.y = 1.08; deskT.rotation.x = -.35; g.add(deskT);
    const pg = new THREE.Mesh(attrs(new THREE.PlaneGeometry(.5, .38), 2), paper); pg.position.set(0, 1.13, .02); pg.rotation.x = -Math.PI / 2 - .35; g.add(pg);
    for (let i = 0; i < 5; i++) { const sh = new THREE.Mesh(attrs(new THREE.PlaneGeometry(.32, .42), 2), paper); sh.rotation.x = -Math.PI / 2; sh.rotation.z = rnd(0, 6); sh.position.set(rnd(-.8, .8), .012 + i * .002, rnd(-.6, .6)); g.add(sh); } // the pages it overflowed onto
    scene.add(g); happen.objs.push(g, flat(ringGeo, basic(0xe6e0c8, .35, true), x, z, .9)); room.pillars.push({ x, z, r: .3 }); Object.assign(happen, { x, z });
  }
  else if (h.k === 'mirror') { // one of Halcyon's tall glazed mirrors, the kind they hang in every hall so the hushed can check they are still white
    const [x, z] = freeSpot(rnd(-4, 4), rnd(-6, -2), 1.1), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, 6 - z) * .6;
    const fr = surfMat(envU(), [.78, .66, .4]); for (const [w, hh, px, py] of [[.12, 2.3, -.62, 1.15], [.12, 2.3, .62, 1.15], [1.36, .12, 0, 2.3], [1.36, .14, 0, .07]]) { const b = new THREE.Mesh(attrs(new THREE.BoxGeometry(w, hh, .12), 11), fr); b.position.set(px, py, 0); g.add(b); }
    const gm = new THREE.MeshBasicMaterial({ color: 0x8a86a8, transparent: true, opacity: .72, side: THREE.DoubleSide }), gl = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 2.1), gm); gl.position.set(0, 1.18, .01); g.add(gl);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(.18, 2.1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, depthWrite: false })); sh.position.set(-.3, 1.18, .02); sh.rotation.z = .12; g.add(sh);
    scene.add(g); happen.objs.push(g, flat(ringGeo, basic(0xc9a8ff, .3, true), x, z, 1.1)); room.pillars.push({ x, z, r: .5 }); Object.assign(happen, { x, z, gm, sh, g });
  }
}
// a child's chalk arrow, wobbly, done in two goes
let chalkT = null;
function chalkTex() { if (chalkT) return chalkT; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let p = 0; p < 2; p++) { g.globalAlpha = p ? .55 : 1; g.lineWidth = p ? 6 : 10; const j = () => (Math.random() - .5) * 3; g.beginPath(); g.moveTo(32 + j(), 56 + j()); g.lineTo(32 + j(), 14 + j()); g.moveTo(17 + j(), 28 + j()); g.lineTo(32 + j(), 12 + j()); g.lineTo(47 + j(), 28 + j()); g.stroke(); }
  return chalkT = new THREE.CanvasTexture(c); }
// what the glass shows: the most particular thing it can say about this Ode
function reflection() {
  const G = save.guards || {}, gone = ['e', 'm', 'c', 'a', 'i'].filter(k => G[k]).length + (save.wins >= 1 ? 1 : 0) + ((save.ends || 0) >= 1 ? 1 : 0), d = save.deaths || 0, L = [];
  if (save.charm === 'robe') L.push('In the glass you are wearing white, and you look rested. You hate how rested you look.');
  if (gone >= 5) L.push(`Behind the you in the glass there is a long table, and ${gone} of its seven seats are empty.`);
  if (d >= 15) L.push(`The one in the glass has more cracks than you do. ${d} falls, and every one of them shows. It is still holding the torch.`);
  if ((save.ends || 0) >= 1) L.push('In the glass, the Spire is dark and the city is loud. It looks back at you like it is waiting to see if that holds.');
  if ((save.freed || 0) >= 5) L.push(`Kites in the glass, ${save.freed} of them, wheeling over your head with warm eyes.`);
  if (gone >= 1 && gone < 5) L.push(`Behind the you in the glass, a Cantor's seat stands empty. ${gone > 1 ? `${gone} of them.` : 'Only one, so far.'}`);
  if (d >= 4 && d < 15) L.push(`The glass is the white of the hush, and you are not. ${d} times it nearly kept you.`);
  L.push(`Run ${(save.runs || 0) + 1}. The one in the glass is holding a lamp too, and it is lit.`);
  return L[0];
}
// a sleeper wakes: and the ones standing near it hear that, and wake too
function wakeUp(e, r) { if (!e.sleep) return; e.sleep = 0; e.cd = Math.max(e.cd, .5); e.a.seize = 0; texts.push({ x: e.a.x, y: 2.5, z: e.a.z, t: .8, s: '!', c: RED, big: true }); 
  for (const o of ents) if (o.sleep && o !== e && Math.hypot(o.a.x - e.a.x, o.a.z - e.a.z) < r) { o.sleep = 0; o.cd = Math.max(o.cd, .9); o.a.seize = 0; } }
function happenDone(pay, a, b) { const H = happen; { const V = { echo: 'k_echo', hollis: 'k_cantor', kilndoor: 'l_throat', hear: 'l_hear', signal: 'k_fire', foe: 'k_hands' }[H.k]; if (V) verse(V); if (H.k === 'lanterns' && H.got === H.L.length) verse('l_carry'); } H.h.done = 1; H.st = 9; (run.happened = run.happened || []).push(H.k); if (pay) run.embers += pay; if (a || b) showBanner(a, b); }
function happenFrame(dt, playing) {
  const H = happen; if (H && H.k === 'echo' && H.fade > 0 && H.g) { H.fade -= dt; H.m.opacity = Math.max(0, H.fade / 1.2 * .4); H.g.position.y += dt * .6; }
  if (!H || !playing || H.st === 9 && !H.kite) return; H.t += dt;
  const live = ents.filter(e => !e.dying && !e.march && e.st !== 'intro'), fight = !door && (live.length > 0 || tele.length > 0 || waveI < waves.length), sc = 1 + (run.room - 1) * .16;
  if (H.k === 'fell') { const k = .8 + .3 * Math.sin(time * 13) * Math.sin(time * 4.3); H.fl.scale.set(k, 1.6 * k, k);
    if (Math.hypot(pa.x - H.x, pa.z - H.z) < 1) { const n = 6 + 2 * run.room, c = H.h.cause; pl.hp = Math.min(pl.maxhp, pl.hp + 12); S.pickup('balm'); burst(H.x, .5, H.z, 24, C_TEAL, 2.5, 2.5, .8); scene.remove(H.objs[1]); H.fl.visible = false;
      bark('fell'); happenDone(n, 'WHERE YOU FELL', `The last Ode got this far${c ? ', and ' + c + ' stopped them' : ''}. They left ${n} glints, a letter, and a wick still lit.`); lore('lo_fell'); } }
  else if (H.k === 'procession') {
    // in the lull after the first wave: a file of the Stilled crosses the room behind a bell. Let them pass and they never look up
    if (H.st === 0 && waveI >= 1 && waveI < waves.length && !live.length && !tele.length) { H.st = 1; H.T = 0; H.m = []; const z0 = clamp(pa.z > 0 ? -4 : 4, -HN + 3, HN - 3), dir = Math.random() < .5 ? 1 : -1; H.dir = dir;
      for (let i = 0; i < 6; i++) { const e = mkEnemy('f', -dir * (HN - 1.2 + i * 1.5), z0 + (i % 2 ? .35 : -.35)); e.march = 1; e.st = 'march'; e.cd = 99; e.mx = dir; e.a.yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2; ents.push(e); H.m.push(e); }
      showBanner('A PROCESSION', 'Make way for the Honoured. Keep back and keep your hands down, and they will never look up.'); S.toll(.8); waveT = Math.max(waveT, 1); }
    else if (H.st === 1) { H.T += dt; const M = H.m.filter(e => ents.includes(e) && !e.dying);
      if (M.some(e => e.hp < e.maxhp || dist(e.a, pa) < 1.15)) { for (const e of M) { e.march = 0; e.st = 'chase'; e.cd = .4 + Math.random() * .6; } S.toll(1.2); addShake(.15); run.outs = [...(run.outs || []), 'seen']; bark('seen'); happenDone(0, '', 'They have seen you. All of them.'); }
      else { if (H.T > 3 && Math.floor(H.T / 3) !== Math.floor((H.T - dt) / 3)) S.toll(.45);
        for (const e of M) if (Math.abs(e.a.x) > HN - .5 && e.a.x * H.dir > 0 || H.T > 22) { removeActor(e.a); ents.splice(ents.indexOf(e), 1); }
        if (!H.m.some(e => ents.includes(e))) { run.outs = [...(run.outs || []), 'slipped']; bark('slipped'); happenDone(12, '', 'They did not see you. +12 glints, taken from the last one\'s pocket.'); } } } }
  else if (H.k === 'hollis') { // Hollis looks in: every one of them stops and turns its face to Ode, he says what he has to say, and then they come on harder
    if (H.st === 0 && H.t > 3.5 && live.filter(e => !e.cant).length >= 3) { H.st = 1; H.T = 2.1; for (const e of live) if (!e.cant) { e.held = 2.1; e.stun = Math.max(e.stun, 2.1); faceTo(e.a, pa.x, pa.z, 1, 99); }
      pa.seize = Math.max(pa.seize, .7); showBanner('HOLLIS LOOKS IN', HOLLIS_LOOKS() + '  · Hollis'); S.toll(1.4); A.tone(52, 2.2, 'sawtooth', .07, -8); addShake(.2); rum(400, .6, .3); obSlow = Math.max(obSlow, 1.2); }
    else if (H.st === 1) { H.T -= dt; if (H.T <= 0) { for (const e of live) if (!e.cant) { e.spd *= 1.22; e.cd = Math.min(e.cd, .3); e.a.echoAmt = 1.3; } if (run) run.hold = Math.min(.95, (run.hold || 0) + .08); S.ring(); addShake(.15); happenDone(0); H.h.pay = 1; bark('hollis'); } } }
  else if (H.k === 'kite') { // a kite Ode let go comes back over the wall, once, for the biggest thing in the room
    if (H.st === 0 && H.t > 3 && live.length >= 2) { const tg = live.filter(e => !e.cant && e.t !== 'w' && !e.hidden).sort((a, b) => b.hp - a.hp)[0]; if (tg) { H.st = 1; H.tg = tg; const k = H.kite = new Kite(); if (!k.group.parent) scene.add(k.group);
        try { if (k.fm) for (const f of k.fm) { f.base.setRGB(.55, 1.15, 1.05); f.m.uniforms.uTint.value.copy(f.base); } else k.mat.uniforms.uTint.value.setRGB(.55, 1.15, 1.05); } catch (err) { }
        k.x = tg.a.x - 9; k.z = tg.a.z - 4; k.y = 9; k.ty = 9; k.mode = 'dive'; showBanner('', 'A kite comes over the wall with warm eyes. One you let go.'); A.tone(880, .5, 'sine', .035, 440); } }
    else if (H.st === 1 || H.st === 9 && H.kite) { const k = H.kite, tg = H.tg;
      if (H.st === 1) { const tx = tg.a.x, tz = tg.a.z, dx = tx - k.x, dz = tz - k.z, dd = Math.hypot(dx, dz) || 1; k.vx = dx / dd * 12; k.vz = dz / dd * 12; k.ty = 1.1; if (Math.random() < dt * 30) burst(k.x, k.y, k.z, 1, C_TEAL, .3, .5, .6);
        if (dd < .9 || !ents.includes(tg)) { if (ents.includes(tg) && !tg.dying) { hurtEnemy(tg, 55 * sc, k.vx * .5, k.vz * .5, true); tg.stun = Math.max(tg.stun, 2); } burst(tx, 1, tz, 30, C_TEAL, 4, 3, .8); addShake(.18); S.land('b'); k.mode = 'freed'; k.ty = 12; happenDone(0); H.fly = 2.5; } }
      else { H.fly -= dt; if (H.fly <= 0) { scene.remove(k.group); if (k.shadowMesh) scene.remove(k.shadowMesh); H.kite = null; return; } }
      k.update(dt); } }
  else if (H.k === 'echo') { // once the room is quiet: somebody behind Ode, in his coat, with an unlit torch. Turn around and go to it
    if (H.st === 0 && room.calm && clearT < 0 && pl) { const bx = pa.x - Math.sin(pa.yaw) * 3.6, bz = pa.z - Math.cos(pa.yaw) * 3.6, [x, z] = freeSpot(clamp(bx, -HN + 2, HN - 2), clamp(bz, -HN + 2, HN - 2.5), .8);
      const g = new THREE.Group(), m = ghostMat(); m.uniforms.uCol.value.setRGB(.25, .9, .82); m.opacity = .35; const b = new THREE.Mesh(ghostBody, m), hd = new THREE.Mesh(ghostHead, m); b.position.y = .55; hd.position.y = 1.25; g.add(b, hd);
      const tq = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, .9, 6), m); tq.position.set(.28, .7, .1); tq.rotation.z = -.25; g.add(tq); g.position.set(x, 0, z); scene.add(g);
      H.objs.push(g, flat(ringGeo, basic(0x3fd6c8, .35, true), x, z, .9)); H.g = g; H.m = m; H.x = x; H.z = z; H.st = 1; H.T = 0;
      showBanner('', 'Somebody behind you. Turn around.'); A.tone(330, 1.2, 'sine', .03, 220); }
    else if (H.st === 1) { H.T += dt; H.g.position.y = .06 + Math.sin(time * 1.4) * .05; H.g.rotation.y = Math.atan2(pa.x - H.x, pa.z - H.z); H.m.opacity = .32 + .1 * Math.sin(time * 3);
      if (Math.hypot(pa.x - H.x, pa.z - H.z) < 1.3) { const got = PAGES.filter(P => save.pages.includes(P.id)), P = got.length ? got[ri(got.length)] : null, line = P ? P.lines[ri(P.lines.length)] : 'Keep my lamp lit.';
        burst(H.x, 1, H.z, 26, C_TEAL, 2, 2.4, .9); H.st = 2; H.T = 0; bark('echo'); happenDone(10, 'ANOTHER ECHO', `Wearing your coat, and memories of you. It hands you a page in your own writing: "${line}" Then it goes out like a wick. +10 glints`); H.st = 9; H.fade = 1.2; } } }
  else if (H.k === 'moths') { // a cloud of pale moths has come to the lamp and will not leave it. Come through untouched and they go up together at the end
    if (H.st === 0 && !H.M && pl) { H.M = []; H.v = new THREE.Vector3(); const gm = new THREE.SphereGeometry(.032, 5, 4);
      for (let i = 0; i < 44; i++) { const m = new THREE.Mesh(gm, basic(i % 4 ? 0xd8fff8 : 0xb48cff, .9, true)); m.frustumCulled = false; scene.add(m); H.objs.push(m); H.M.push({ m, a: rnd(0, 6.28), r: rnd(.3, 1.05), y: rnd(-.4, .45), w: rnd(1.6, 3.6) * (i % 2 ? 1 : -1), ph: rnd(0, 6), vx: 0, vy: 0, vz: 0 }); }
      showBanner('MOTHLIGHT', 'Moths have come to the lamp. Come through this room untouched and they stay with you.'); A.tone(1568, 1.2, 'sine', .02, 2093); H.hp0 = pl.hp; H.pay = 8 + 2 * run.room; }
    if (H.M) { const tp = pa.mesh.tip ? pa.mesh.tip.getWorldPosition(H.v) : H.v.set(pa.x, 1.8, pa.z);
      if (H.st === 0) { if (pl.hp < H.hp0 - .5) { H.st = 2; H.T = 0; for (const q of H.M) { const an = rnd(0, 6.28), sp = rnd(3, 8); q.vx = Math.cos(an) * sp; q.vz = Math.sin(an) * sp; q.vy = rnd(1, 4.5); } for (const e of ents) if (!e.dying && !e.cant && dist(e.a, pa) < 4) e.stun = Math.max(e.stun, 1); burst(tp.x, tp.y, tp.z, 22, [.85, 1, .97], 4, 3, .6); showBanner('', 'The moths scatter.'); }
        else { H.hp0 = Math.max(H.hp0, pl.hp); if (room.calm && clearT < 0) { H.st = 3; H.T = 0; pl.hp = Math.min(pl.maxhp, pl.hp + 8); A.tone(1047, 1.6, 'sine', .03, 2093); } } }
      if (H.st !== 0) H.T += dt;
      for (const q of H.M) { q.a += q.w * dt;
        if (H.st === 2) { q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.position.z += q.vz * dt; q.m.material.opacity = Math.max(0, .9 - H.T * 1.1); continue; }
        if (H.st === 3) { q.r += dt * .55; q.y += dt * (1.3 + q.ph * .25); q.m.material.opacity = Math.max(0, Math.min(.9, 2.2 - H.T)); }
        const fl = .08 * Math.sin(time * 7 + q.ph); q.m.position.set(tp.x + Math.cos(q.a) * (q.r + fl), tp.y + q.y + Math.sin(time * 3 + q.ph) * .09, tp.z + Math.sin(q.a) * (q.r + fl)); q.m.scale.setScalar(.8 + .5 * Math.abs(Math.sin(time * 14 + q.ph))); }
      if (H.st === 2 && H.T > 1) { H.h.done = 1; H.st = 9; }
      if (H.st === 3 && H.T > 2.4) happenDone(H.pay, 'MOTHLIGHT', `Not one of them left the lamp. They went up together, and left ${H.pay} glints where they had been.`); } }
  else if (H.k === 'count') { // the Spire counts the room. Everything it holds stops on the toll; Ode, who it does not hold, has three breaths
    if (H.st === 0 && fight && H.t > 5 && live.length >= 2 && pl) { H.st = 1; H.T = 0; H.n = 0; countT = 3.8; showBanner('THE COUNT', 'The Spire is counting. Everything it holds stands still. It does not hold you.'); }
    if (H.st === 1) { H.T += dt; countT = Math.max(0, 3.8 - H.T);
      if (H.n < 3 && H.T >= H.n * 1.2) { H.n++; S.toll(.6); addShake(.12); for (const e of ents) if (!e.dying && !e.cant && e.st !== 'intro') { e.stun = Math.max(e.stun || 0, 3.8 - H.T); burst(e.a.x, 2.3, e.a.z, 5, [.75, .55, 1], 1, 1.6, .5); } }
      if (H.T >= 3.8) { countT = 0; happenDone(0, '', 'The count ends. They remember how to move.'); } } }
  else if (H.k === 'rain') { // glaze coming down off the roofs like slow hail while the fight goes on. When the last of them stops, so does the rain: it hangs where it is
    if (!H.R && pl) { H.R = []; const gs = new THREE.BoxGeometry(.07, .3, .02);
      for (let i = 0; i < 130; i++) { const m = new THREE.Mesh(gs, basic(i % 5 ? 0xffffff : 0xcdb8ff, .95, i % 3 === 0)); m.frustumCulled = false; m.position.set(rnd(-9, 9), rnd(0, 10), rnd(-9, 7)); m.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); scene.add(m); H.objs.push(m); H.R.push({ m, v: rnd(2.2, 4.5), r: rnd(-3, 3) }); }
      showBanner('GLAZE RAIN', 'Porcelain is coming off the roofs. It will stop when they do.'); H.pay = 6 + run.room; }
    if (H.R) { if (H.st === 0 && room.calm && clearT < 0) { H.st = 1; H.T = 0; A.tone(1760, 1.8, 'sine', .025, 1320); }
      if (H.st === 1) H.T += dt;
      for (const q of H.R) { if (H.st === 0) { q.m.position.y -= q.v * dt; q.m.rotation.x += q.r * dt; q.m.rotation.z += q.r * .6 * dt; if (q.m.position.y < 0) { if (Math.random() < .25) burst(q.m.position.x, .05, q.m.position.z, 2, [.95, .93, .9], 1, 1, .3); q.m.position.y += 10; q.m.position.x = rnd(-9, 9); q.m.position.z = rnd(-9, 7); } }
        else { q.m.rotation.y += dt * .8; if (H.T > 2.2) { q.m.position.y += dt * (1 + q.v * .4); q.m.material.transparent = true; q.m.material.opacity = Math.max(0, .85 - (H.T - 2.2) * .7); } } }
      if (H.st === 1 && H.T > 3.6) happenDone(H.pay, 'GLAZE RAIN', `It stopped when they did, and hung there. Then it went back up. ${H.pay} glints in what it left.`); } }
  else if (H.k === 'beam') { // the room goes quiet and, far off, the signal tower's lamp swings round to look: a bar of teal light across the floor
    if (H.st === 0 && room.calm && clearT < 0 && pl) { H.st = 1; H.T = 0; H.px = -20; H.pz = -16; const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 2.6), basic(0x3fe6d4, .0, true)); m.rotation.x = -Math.PI / 2; m.frustumCulled = false; const g = new THREE.Group(); g.position.set(H.px, .06, H.pz); m.position.x = 30; g.add(m); scene.add(g); H.objs.push(g); H.g = g; H.m = m.material;
      H.a0 = -1.25; H.a1 = .15; showBanner('THE TOWER', 'Calder has seen the room go quiet. The lamp swings round to look.'); A.tone(880, 2.2, 'sine', .03, 1320); }
    if (H.st === 1) { H.T += dt; const u = Math.min(1, H.T / 4.2), a = H.a0 + (H.a1 - H.a0) * u; H.g.rotation.y = -a; H.m.opacity = .32 * Math.sin(u * Math.PI);
      const oa = Math.atan2(pa.z - H.pz, pa.x - H.px); if (!H.hit && Math.abs(oa - a) < .05) { H.hit = 1; const h = Math.min(10, pl.maxhp - pl.hp); pl.hp += h; burst(pa.x, 1.2, pa.z, 26, C_TEAL, 3, 3, .8); S.pickup('balm'); texts.push({ x: pa.x, y: 2.8, z: pa.z, t: 1.3, s: 'SEEN', c: '#3fd6c8', big: true }); }
      if (u >= 1) happenDone(0, '', H.hit ? 'The lamp found you, and blinked twice.' : 'The lamp went over the room and did not find you.'); } }
  else if (H.k === 'flowers') { // where each of them falls, salt comes up through the floor and opens like a flower. When the room is quiet they ring, one after another
    if (!H.F && pl) { H.F = []; H.grow = []; showBanner('SALT FLOWERS', 'The floor remembers who falls on it. Something is growing where they do.'); }
    if (H.F) { for (const [x, z] of H.grow.splice(0)) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rnd(0, 6); const pet = [];
        for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, m = new THREE.Mesh(new THREE.ConeGeometry(.07, .5 + (i % 2) * .16, 4), basic(i % 3 ? 0xf4f6f4 : 0xbfeee8, .95, false)); m.position.set(Math.cos(a) * .12, .2, Math.sin(a) * .12); m.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); g.add(m); pet.push(m); }
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(.09), basic(0x9ffcf2, .9, true)); core.position.y = .32; g.add(core); g.scale.setScalar(.01); scene.add(g); H.objs.push(g); H.F.push({ g, core, t: 0, x, z, rung: 0 }); burst(x, .1, z, 8, [.95, .97, .96], 1.5, 2, .5); }
      for (const f of H.F) { f.t += dt; const k = Math.min(1, f.t / .7), e = 1 - (1 - k) * (1 - k); f.g.scale.setScalar(.01 + e * (1 + (f.rung ? .25 * Math.max(0, 1 - (H.T - f.rung) * 2) : 0))); f.core.rotation.y += dt * 2; f.core.material.opacity = .6 + .3 * Math.sin(time * 3 + f.x); }
      if (H.st === 0 && room.calm && clearT < 0) { H.st = H.F.length ? 2 : 9; H.T = 0; H.i = 0; if (!H.F.length) H.h.done = 1; }
      if (H.st === 2) { H.T += dt; while (H.i < H.F.length && H.T > .25 + H.i * .28) { const f = H.F[H.i]; f.rung = H.T; A.tone(784 * Math.pow(1.122, H.i % 8), .9, 'sine', .03, 1568); burst(f.x, .5, f.z, 10, C_TEAL, 2, 3, .6); H.i++; }
        if (H.T > .25 + H.F.length * .28 + 1) { const n = H.F.length * 2 + run.room; happenDone(n, 'SALT FLOWERS', `${H.F.length} of them, ringing one after another. ${n} glints in the salt.`); } } } }
  else if (H.k === 'lampwalk') { // the room goes quiet and the Static light the way on: small flames, one after another, from where Ode stands to the door
    if (H.st === 0 && room.calm && clearT < 0 && pl) { H.st = 1; H.T = 0; H.L = []; const d0 = DOORS.find(d => !d.shut) || DOORS[0], tx = d0.x, tz = d0.z !== undefined ? d0.z : -HN, sx = pa.x, sz = pa.z;
      for (let i = 1; i <= 11; i++) { const u = i / 12, x = sx + (tx - sx) * u + Math.sin(u * Math.PI) * 1.4, z = sz + (tz - sz) * u, g = new THREE.Group(); g.position.set(x, 0, z);
        const fl = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), basic(0x9ffcf2, 0, true)); fl.scale.set(.8, 1.7, .8); fl.position.y = .22; const hal = new THREE.Mesh(new THREE.SphereGeometry(.32, 8, 6), basic(0x3fe6d4, 0, true)); hal.position.y = .22; const cup = new THREE.Mesh(new THREE.CylinderGeometry(.07, .05, .08, 8), basic(0x2a2622, 1, false)); cup.position.y = .04; cup.visible = false;
        g.add(fl, hal, cup); scene.add(g); H.objs.push(g); H.L.push({ g, fl, hal, cup, x, z, on: 0, got: 0 }); }
      showBanner('A ROAD OF LAMPS', 'Somebody has been here before you, setting lamps down. They light as you come.'); }
    if (H.st === 1) { H.T += dt; let got = 0; H.L.forEach((l, i) => { if (!l.on && H.T > .4 + i * .22) { l.on = time; l.cup.visible = true; A.tone(660 + i * 55, .5, 'sine', .02, 990); burst(l.x, .3, l.z, 6, C_TEAL, 1.5, 2, .4); }
        if (l.on) { const k = Math.min(1, (time - l.on) * 3), f = .85 + Math.sin(time * 11 + i) * .12; l.fl.material.opacity = .95 * k * (l.got ? .4 : 1); l.hal.material.opacity = .13 * k * f; l.fl.scale.set(.8 * f, 1.7 * f, .8 * f);
          if (!l.got && Math.hypot(pa.x - l.x, pa.z - l.z) < .9) { l.got = 1; pl.hp = Math.min(pl.maxhp, pl.hp + 1); burst(l.x, .5, l.z, 8, [.85, 1, .97], 2, 3, .5); A.tone(1320 + i * 40, .4, 'sine', .02, 1760); } }
        if (l.got) got++; });
      if (got >= 8 || H.T > 40) { const n = got + run.room; happenDone(got >= 8 ? n : 0, got >= 8 ? 'A ROAD OF LAMPS' : '', got >= 8 ? `You walked it. ${n} glints, and a little warmth off every flame.` : ''); } } }
  else if (H.k === 'lanterns') { // once the room is quiet, somebody lets paper lanterns go from the floor. Walk under one before it rises out of reach and it carries a little up with it
    if (H.st === 0 && room.calm && clearT < 0 && pl) { H.st = 1; H.L = []; H.got = 0;
      for (let i = 0; i < 7; i++) { const [x, z] = floorPt(2, .5), g = new THREE.Group(), body = new THREE.Mesh(lanternGeo, basic(0xffa860, .55, true)), core = new THREE.Mesh(lanternCore, basic(0xfff0c8, .95, true)), rim = new THREE.Mesh(lanternRim, basic(0x5a3a22, .9, false));
        core.position.y = -.08; rim.position.y = -.2; g.add(body, core, rim); g.scale.setScalar(1.45); g.position.set(x, .2, z); g.visible = false; scene.add(g); const ring = flat(ringGeo, basic(0xffb060, 0, true), x, z, .7); H.objs.push(g, ring); H.L.push({ g, body, ring, x, z, y: .2, d: .3 + i * .45, got: 0, out: 0, ph: rnd(0, 6) }); }
      showBanner('LAMPLIGHT', 'Somebody is letting lanterns go. Walk under them before they rise out of reach.'); A.tone(523, 1.4, 'sine', .025, 784); }
    else if (H.st === 1) { let left = 0;
      for (const l of H.L) { if (l.out) continue; left++;
        if (l.d > 0) { l.d -= dt; if (l.d <= 0) { l.g.visible = true; burst(l.x, .3, l.z, 8, [1, .75, .4], 1, 1.5, .5); } continue; }
        if (l.got) { l.y += dt * (2 + l.y); l.body.material.opacity = Math.min(1, l.body.material.opacity + dt); if (l.y > 9) { l.out = 1; l.g.visible = false; } l.ring.material.opacity = 0; }
        else { l.y += dt * .3; l.x += Math.sin(time * .6 + l.ph) * dt * .25; l.z += Math.cos(time * .5 + l.ph) * dt * .12;
          if (l.y > 3.6) { l.out = 1; l.g.visible = false; l.ring.material.opacity = 0; burst(l.x, l.y, l.z, 6, [1, .7, .4], .5, .5, .5); continue; }
          if (l.y < 2.5 && Math.hypot(pa.x - l.x, pa.z - l.z) < .95) { l.got = 1; H.got++; run.embers += 3; burst(l.x, l.y, l.z, 16, [1, .8, .45], 1.5, 2, .7); texts.push({ x: l.x, y: l.y + .6, z: l.z, t: .9, s: '+3', c: '#ffc47a', big: false }); A.tone(523 * Math.pow(1.122, H.got), .6, 'sine', .03, 0); if (H.got === 1) bark('lanterns', .7); } }
        l.g.position.set(l.x, l.y + Math.sin(time * 2 + l.ph) * .05, l.z); l.g.rotation.y += dt * .4; l.ring.position.set(l.x, .04, l.z); l.ring.material.opacity = l.got || l.out || l.d > 0 ? 0 : .5 * clamp((2.5 - l.y) / .6, 0, 1); } // the warm ring under one says: still in reach
      if (!left) { const all = H.got === H.L.length; if (all) { pl.hp = Math.min(pl.maxhp, pl.hp + 15); S.reward('mend'); } happenDone(0, 'LAMPLIGHT, CARRY ME', H.got ? `You carried ${H.got} of ${H.L.length} up past the hum.${all ? ' Every one. +15 HP.' : ''} Somebody in Halcyon is looking up.` : 'They went up without you. Somebody in Halcyon is looking up anyway.'); (run.outs = run.outs || []).push(all ? 'lanterns_all' : 'lanterns'); } } }
  else if (H.k === 'dare') { // Sable's wager, chalked on the floor by a candle: clear this room without a scratch, or before the candle burns down
    if (H.st === 0 && H.t > 1 && fight && live.length) { H.st = 1; H.kind = Math.random() < .5 ? 'clean' : 'quick'; H.d0 = run.roomDmg || 0; H.T = H.kind === 'quick' ? 32 + run.room * 2 : 0; H.T0 = H.T;
      const [x, z] = freeSpot(rnd(-5, 5), rnd(-6, -3), .8), g = new THREE.Group(); g.position.set(x, 0, z);
      const wax = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.11, .13, 1, 10), 2), surfMat(envU(), [.86, .82, .74])); wax.position.y = .5; g.add(wax);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), basic(0xc9a8ff, .95, true)); fl.position.y = 1.08; g.add(fl);
      const base = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.24, .28, .06, 12), 11), surfMat(envU(), [.72, .5, .26])); base.position.y = .03; g.add(base);
      scene.add(g); H.objs.push(g, flat(ringGeo, basic(0xc9a8ff, .4, true), x, z, .8)); Object.assign(H, { x, z, g, wax, fl });
      showBanner("SABLE'S WAGER", H.kind === 'clean' ? 'Chalk by a candle: "Bet you can\'t clear this one without a scratch. —S." The candle stays lit while you do.' : 'Chalk by a candle: "Bet you can\'t clear this one before the candle burns down. —S."');
      A.tone(587, .5, 'triangle', .03, 880); }
    else if (H.st === 1) {
      const k = .85 + .25 * Math.sin(time * 15) * Math.sin(time * 5.1); H.fl.scale.set(k, 1.5 * k, k);
      if (H.kind === 'quick') { H.T -= dt; const u = Math.max(.08, H.T / H.T0); H.wax.scale.y = u; H.wax.position.y = .5 * u; H.fl.position.y = u + .08; if (H.T < 6 && Math.floor(H.T) !== Math.floor(H.T + dt)) A.tone(880, .08, 'sine', .02); }
      const broke = H.kind === 'clean' ? (run.roomDmg || 0) > H.d0 : H.T <= 0;
      if (broke) { H.st = 9; H.h.done = 1; (run.happened = run.happened || []).push('dare'); run.outs = [...(run.outs || []), 'wager_lost']; H.fl.visible = false; burst(H.x, 1.1, H.z, 14, C_DUST, 1, 1.2, .6); S.crack(); showBanner('', H.kind === 'clean' ? 'The candle gutters. Sable will never let you hear the end of it.' : 'The candle burns down. Somewhere on the Saltreach, Sable is laughing.'); }
      else if (!fight && waveI >= waves.length) { const n = 20 + run.room * 3; pl.hp = Math.min(pl.maxhp, pl.hp + 10); H.fl.material.color.setHex(0x3fd6c8); burst(H.x, 1.1, H.z, 30, C_TEAL, 2.4, 2.4, .9); addRing(H.x, H.z, .2, 6, 2.2, 0, true); S.reward('mend'); A.music.stinger(1);
        run.outs = [...(run.outs || []), 'wager']; happenDone(n, 'WAGER WON', `${H.kind === 'clean' ? 'Not a scratch.' : 'With wick to spare.'} Sable's stake is under the candle: +${n} glints, and the candle's warmth (+10).`); } } }
  else if (H.k === 'chalk') { // once the room is quiet: arrows in teal chalk, drawn small and low. One of Halcyon's children is still awake, and wants you to find something
    if (H.st === 0 && room.calm && clearT < 0 && pl && !banner) { H.st = 1; H.T = 0;
      let best = null, bd = 0; for (let i = 0; i < 12; i++) { const [x, z] = floorPt(2, .7), d = Math.hypot(x - pa.x, z - pa.z); if (d > bd && d < 13) { bd = d; best = [x, z]; } }
      const [tx, tz] = best || floorPt(2, .7); H.x = tx; H.z = tz; H.arrows = [];
      const n = Math.max(3, Math.floor(bd / 1.3)), tex = chalkTex();
      for (let i = 1; i <= n; i++) { const u = i / (n + 1), w = Math.sin(u * Math.PI * 2) * 1.2, dx = tx - pa.x, dz = tz - pa.z, L = Math.hypot(dx, dz) || 1, px = -dz / L, pz = dx / L;
        const x = pa.x + dx * u + px * w, z = pa.z + dz * u + pz * w, u2 = (i + .5) / (n + 1), w2 = Math.sin(u2 * Math.PI * 2) * 1.2, nx = pa.x + dx * u2 + px * w2 - x, nz = pa.z + dz * u2 + pz * w2 - z;
        const m = flat(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, color: 0x9ffcf2, blending: THREE.AdditiveBlending }), x, z, .95); m.rotation.z = Math.atan2(-nx, -nz); m.position.y = .025; H.objs.push(m); H.arrows.push({ m, d: i * .22 }); }
      const st = new THREE.Mesh(attrs(new THREE.BoxGeometry(.5, .08, .5), 7), surfMat(envU(), [.6, .58, .55])); st.position.set(tx, .04, tz); st.rotation.y = .4; scene.add(st); H.st0 = st;
      const ring = flat(ringGeo, basic(0x3fd6c8, .5, true), tx, tz, .7); H.objs.push(st, ring); H.ring = ring;
      showBanner('', 'Chalk arrows on the floor, drawn small and low. Somebody little drew these.'); A.tone(698, .4, 'triangle', .02, 784); }
    else if (H.st === 1) { H.T += dt; for (const a of H.arrows) a.m.material.opacity = clamp((H.T - a.d) * 2, 0, .85) * (.85 + .15 * Math.sin(time * 3 + a.d * 4));
      H.ring.material.opacity = .35 + .25 * Math.sin(time * 4);
      if (Math.hypot(pa.x - H.x, pa.z - H.z) < .9) { const n = 12 + run.room * 2; H.st0.position.y = .12; H.st0.rotation.z = .5; burst(H.x, .3, H.z, 22, C_TEAL, 2, 2, .8); shards(H.x, .3, H.z, 6, 2); S.pickup('balm');
        happenDone(n, 'UNDER THE LOOSE STONE', `A tin with ${n} glints in it, a stub of teal chalk, and a drawing of a lamp with a face. On the back, in big letters: KEEP IT LIT.`); bark('chalk', .8); } } }
  else if (H.k === 'mirror') { // walk up to the glass once the room is quiet: what looks back has been keeping count
    H.sh.position.x = -.3 + Math.sin(time * .7) * .25;
    if (H.st === 0 && !fight && Math.hypot(pa.x - H.x, pa.z - H.z) < 1.6) { H.st = 1; H.gm.color.setHex(0x3fd6c8); H.gm.opacity = .55; burst(H.x, 1.2, H.z, 30, C_TEAL, 2, 2.6, .9); shards(H.x, 1.2, H.z, 10, 2.5); S.shatter(); addShake(.08);
      pl.hp = Math.min(pl.maxhp, pl.hp + 8); gainXp(5); happenDone(6, 'THE GLASS', reflection() + ' The glass cracks from the middle out. +5 rank, +8 health.'); } }
  else if (H.k === 'peal') { // Vell's apprentices, loose on the rooftops, ring his bells wrong on purpose: every toll knocks the hushed off the count
    if (H.st === 0 && H.t > 2 && fight && live.length >= 2) { H.st = 1; H.n = 0; H.T = 0;
      const [x, z] = freeSpot(rnd(-6, 6), -HN + 1.6, .7), g = new THREE.Group(); g.position.set(x, 0, z); const wood = surfMat(envU(), [.3, .2, .13]), br = surfMat(envU(), [.72, .5, .26]);
      for (const k of [-1, 1]) { const p0 = new THREE.Mesh(attrs(new THREE.BoxGeometry(.12, 2.6, .12), 10), wood); p0.position.set(k * .6, 1.3, 0); g.add(p0); }
      const bar = new THREE.Mesh(attrs(new THREE.BoxGeometry(1.4, .12, .12), 10), wood); bar.position.y = 2.6; g.add(bar);
      const bell = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.16, .42, .6, 16, 1, true), 11), br); bell.position.y = 2.15; bell.material.side = THREE.DoubleSide; g.add(bell);
      scene.add(g); H.objs.push(g); room.pillars.push({ x, z, r: .35 }); Object.assign(H, { x, z, bell });
      showBanner("THE APPRENTICES' PEAL", "Up on the roofs: Vell's apprentices, with one of his bells. They ring it wrong on purpose. Every toll knocks the hushed off the count."); }
    else if (H.st === 1) { H.T -= dt; H.bell.rotation.z = Math.sin(time * 5) * .35 * Math.max(0, H.T + 1);
      if (H.T <= 0 && fight) { H.n++; H.T = 3.6; S.toll(1.3); addShake(.08); rum(150, .3, .2); addRing(H.x, H.z, .3, 12, HN * 2, 0, false, 'a tolling bell'); burst(H.x, 2.2, H.z, 14, [.9, .7, .4], 1.6, 1.4, .6);
        for (const e of live) if (!e.cant && !e.warden) { e.stun = Math.max(e.stun, .9); if (e.st === 'wind' || e.st === 'aim') { e.st = 'rec'; e.stT = 0; if (e.tm) dropTm(e); } e.a.flash = 1; e.a.flashCol = [1, .85, .5]; } }
      if (!fight || H.n >= 5) { run.outs = [...(run.outs || []), 'peal']; happenDone(8, '', `The bell goes quiet. On the roof somebody waves a cap at you and is gone. +8 glints.`); } } }
  else if (H.k === 'bloom') { // since Mereth fell the garden grows wild: wherever one of the hushed goes down in this room, something teal comes up
    if (H.st === 0 && H.t > 1 && fight) { H.st = 1; H.F = []; H.seen = new Set(); showBanner('THE GARDEN GROWS BACK', "Since Mereth fell, the gardens grow wrong. Wherever one of them goes down here, something comes up. Walk through it."); A.tone(392, 1.2, 'sine', .025, 523); }
    else if (H.st === 1) {
      for (const e of ents) if (e.dying && !e.cant && !H.seen.has(e) && H.F.length < 14) { H.seen.add(e); const g = new THREE.Group(); g.position.set(e.a.x, 0, e.a.z); const stem = new THREE.Mesh(new THREE.CylinderGeometry(.015, .02, .45, 5), basic(0x2f7a64, .9, true)); stem.position.y = .22; g.add(stem);
        for (let i = 0; i < 5; i++) { const pt = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 5), basic(0x9ffcf2, .85, true)); const an = i / 5 * 6.28; pt.position.set(Math.cos(an) * .08, .47, Math.sin(an) * .08); g.add(pt); }
        g.scale.setScalar(.01); scene.add(g); H.objs.push(g); H.F.push({ g, x: e.a.x, z: e.a.z, u: 0, got: 0 }); }
      for (const f of H.F) { if (f.got) { f.g.scale.multiplyScalar(Math.pow(.02, dt)); continue; } f.u = Math.min(1, f.u + dt * 1.2); f.g.scale.setScalar((f.u * (2 - f.u)) * (1.3 + .05 * Math.sin(time * 3 + f.x))); f.g.rotation.y += dt * .5;
        if (f.u > .5 && Math.hypot(pa.x - f.x, pa.z - f.z) < .75) { f.got = 1; const h = Math.min(4, pl.maxhp - pl.hp); pl.hp += h; H.healed = (H.healed || 0) + h; burst(f.x, .5, f.z, 12, C_TEAL, 1.4, 1.6, .7); A.tone(784, .3, 'sine', .02, 988); if (h) texts.push({ x: f.x, y: 1.6, z: f.z, t: .9, s: '+' + h, c: '#9ffcf2', big: false }); } }
      if (!fight) { run.outs = [...(run.outs || []), 'bloom']; happenDone(0, '', H.healed ? `The garden took back the room. It gave you ${H.healed} health for it.` : 'The garden takes the room back behind you.'); } } }
  else if (H.k === 'asleep') { // since Aurel went deaf, the Halls don't hear for him: the first of them here are standing asleep. Come in quietly
    if (H.st === 0 && live.length >= 2 && !tele.length) { H.st = 1; H.T = 0; for (const e of live) if (!e.cant && !e.warden && e.t !== 'w') { e.sleep = 1; e.a.seize = .6; }
      showBanner('NOBODY IS LISTENING', "Since Aurel went deaf, nobody listens for him. These ones are standing asleep. Walk soft. Your first strike on a sleeper lands two and a half times as hard."); }
    else if (H.st === 1) { H.T += dt; let any = 0;
      for (const e of live) { if (!e.sleep) continue; any = 1; const d = Math.hypot(pa.x - e.a.x, pa.z - e.a.z); e.a.seize = .55 + .1 * Math.sin(time * 1.3 + e.a.x);
        if (Math.random() < dt * .6) texts.push({ x: e.a.x, y: 2.3, z: e.a.z, t: 1.4, s: '·  ·  ·', c: '#8a86a8', big: false });
        if (d < 1.4 || (pl.atkT > 0 && d < 3.6) || (pa.dashT > 0 && d < 2.4) || H.T > 40) wakeUp(e, 3); }
      if (!any || !fight) { H.st = 9; H.h.done = 1; (run.happened = run.happened || []).push('asleep'); if (H.sneaks) run.outs = [...(run.outs || []), 'asleep']; } } }
  else if (H.k === 'chorus') { // after Hollis fell: the ones Ode woke come back into the rooms to listen, and hum the wrong notes on purpose
    if (H.st === 0 && H.t > 1 && fight) { H.st = 1; H.G = []; const n = 6 + Math.min(4, Math.floor((save.woken || 0) / 25));
      for (let i = 0; i < n; i++) { const an = i / n * 6.283 + rnd(-.2, .2), r = HN - 1.4, [x, z] = freeSpot(Math.cos(an) * r, Math.sin(an) * r, .5), g = new THREE.Group(), m = ghostMat(); m.uniforms.uCol.value.setRGB(.4, .95, .85); m.opacity = 0;
        const b = new THREE.Mesh(ghostBody, m), hd = new THREE.Mesh(ghostHead, m); b.position.y = .55; hd.position.y = 1.25; g.add(b, hd); g.position.set(x, 0, z); scene.add(g); H.objs.push(g); H.G.push({ g, m, ph: rnd(0, 6) }); }
      showBanner('HALCYON IS LOUD', "The ones you woke came back to listen. They hum the wrong notes, on purpose, and in it your strikes land a quarter harder."); H.hum = 0; }
    else if (H.st === 1) { for (const o of H.G) { o.m.opacity = Math.min(.55, o.m.opacity + dt * .4); o.g.rotation.y = Math.atan2(pa.x - o.g.position.x, pa.z - o.g.position.z); o.g.position.y = Math.sin(time * 1.6 + o.ph) * .05; o.g.rotation.z = Math.sin(time * .9 + o.ph) * .05; }
      H.hum -= dt; if (H.hum <= 0) { H.hum = 2.4; A.tone(rnd(220, 330), 1.6, 'sine', .012, rnd(200, 350)); }
      if (!fight) { run.outs = [...(run.outs || []), 'chorus']; happenDone(10, '', 'They stop humming when the room goes quiet, one by one, and wave, and walk back out into a city that is loud now. +10 glints.'); } } }
  else if (H.k === 'hear') { const b = H.b, dd = Math.hypot(pa.x - H.x, pa.z - H.z), vis = clamp(1 - (dd - 3) / 7, 0, 1);
    if (b.gone) { if (H.st !== 9) { wakeGhost(H.x, H.z, false); save.woken = (save.woken || 0) + 1; store(); S.reward('mend'); burst(H.x, .8, H.z, 30, [1, .88, .65], 2.5, 2.5, .8); bark('hear');
        happenDone(10, 'IF YOU HEAR ANYONE', 'Somebody was hiding in there, humming the wrong notes on purpose so they would remember they were awake. "I heard you coming. I\'ll be right there." +10 glints'); } }
    else { H.cd -= dt; if (H.cd <= 0) { H.cd = 2.2; H.rt = 0; if (vis > .05) A.tone(392 + rnd(-14, 14), .6, 'sine', .008 + .03 * vis, 370 + rnd(-20, 20)); }
    H.rt += dt; const u = Math.min(1, H.rt / 1.5); H.rip.scale.setScalar(.5 + u * 2.6); H.rip.material.opacity = (1 - u) * .7 * Math.max(.15, vis);
    if (!H.told && dd < 8.5) { H.told = 1; showBanner('', 'Somebody is humming in here. Wrong notes, on purpose. If you hear anyone…'); } } }
  else if (H.k === 'signal') { if (H.st === 1) { const k = 1 + .15 * Math.sin(time * 13) * Math.sin(time * 5.1); H.f1.scale.set(k, 1 + .25 * Math.sin(time * 7), k); H.f2.scale.set(1 / k, k, 1 / k); if (Math.random() < dt * 25) burst(H.x, 2.6, H.z, 1, [1, .65, .3], .8, 2.5, 1.2); }
    else if (H.st === 0 && !H.told && Math.hypot(pa.x - H.x, pa.z - H.z) < 4) { H.told = 1; hint('signal'); showBanner('', 'An old beacon, cold. You could see a fire in this from the Saltreach. Strike it to light it.'); } }
  else if (H.k === 'foe') { foeFrame(H, dt); }
  else if (H.k === 'kilndoor') { // knocking from inside, on the count, until the door gives
    if (H.st === 0) { H.knock -= dt; if (H.knock <= 0) { H.knock = H.hits ? 1.1 : 2.2; A.tone(90, .12, 'square', .05, 40); setTimeout(() => A.tone(90, .12, 'square', .05, 40), 180); H.door.position.z = 1.08; burst(H.dx, .5, H.dz, 3, [1, .6, .3], .6, .6, .3); if (!H.told && Math.hypot(pa.x - H.x, pa.z - H.z) < 7) { H.told = 1; showBanner('', 'Someone is knocking inside a kiln. Three knocks, then three more. Break the door.'); } } H.door.position.z += (1.05 - H.door.position.z) * Math.min(1, dt * 8); } }
  else if (H.k === 'namestone') { const w = .55 + .2 * Math.sin(time * 2.4); H.txt.material.opacity = H.st === 9 ? 0 : w; H.pool0.material.opacity = H.st === 9 ? 0 : .12 + .08 * Math.sin(time * 2.4);
    if (H.st === 0 && Math.hypot(pa.x - H.x, pa.z - H.z) < 2.2) { H.st = 1; showBanner('A STONE WITH YOUR NAME', 'ODE. Honoured. Kept. There are flowers on it, and the candle is new. Somebody here has been waiting for you a long time.'); bark('namestone'); A.tone(220, 1.2, 'sine', .03, 110); } }
  else if (H.k === 'petition') { if (H.st === 0 && Math.hypot(pa.x - H.x, pa.z - H.z) < 1.3 && !ents.some(e => !e.dying && !e.hidden && dist(pa, e.a) < 4.5)) { const P0 = PETITIONS[ri(PETITIONS.length)]; S.pickup('page'); burst(H.x, 1.2, H.z, 14, C_INK, 1.2, 1.5, .6); run.embers += 8;
      happenDone(8, 'A PETITION', `"${P0}" Below it, more names than fit on the page. You sign yours under theirs. +8 glints`); bark('petition'); } }
  else if (H.k === 'woken') { // somebody Ode woke, at a window: a shout, a hand bell rung the wrong way, and something thrown down
    if (H.st === 0 && fight && (pl.hp < pl.maxhp * .55 || H.t > 14) && live.length >= 2) { const x = clamp(pa.x + rnd(-2, 2), -HN + 2, HN - 2), z = -HN + 1.2; wakeGhost(x, z, false); const [bx, bz] = freeSpot(pa.x + rnd(-1.5, 1.5), pa.z - 1.5, .5);
      spawnPick('balm', bx, bz, { col: '#ff9a7a', small: true, on: () => { const hh = 25; pl.hp = Math.min(pl.maxhp, pl.hp + hh); S.pickup('balm'); texts.push({ x: pa.x, y: 2.3, z: pa.z, t: .9, s: '+' + hh, c: '#ff9a7a', big: false }); } });
      for (const e of live) if (!e.cant && dist(e.a, pa) < 7) e.stun = Math.max(e.stun, 1.8); addRing(pa.x, pa.z, .3, 10, 7, 0, true); S.toll(.6); S.pickup('scrap');
      happenDone(0, '', `"Lampbearer! Here!" Somebody you woke, at a window. ${save.woken} of them are awake in there now.`); } }
}
// Hollis's strings: violet lines from Orsolo's wrists and the back of his neck up into the dark
let strings = [];
const _sv = new THREE.Vector3();
function makeStrings(e) {
  clearStrings(); const mat = new THREE.LineBasicMaterial({ color: 0xb27bff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const bn of ['handL', 'handR', 'head']) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), mat); l.frustumCulled = false; scene.add(l); strings.push({ e, bn, l, mat, off: rnd(-1, 1) }); }
}
function stringsFrame() {
  if (!strings.length) return; const e = strings[0].e;
  if (!ents.includes(e) || e.dying) { for (const s of strings) s.mat.opacity *= .9; if (strings[0].mat.opacity < .02) clearStrings(); return; }
  for (const s of strings) {
    e.a.rig.by[s.bn].getWorldPosition(_sv); const P = s.l.geometry.attributes.position;
    P.setXYZ(0, _sv.x, _sv.y, _sv.z); P.setXYZ(1, _sv.x + s.off * 1.5 + Math.sin(time * .7 + s.off) * .4, 14, _sv.z - 3); P.needsUpdate = true;
    s.mat.opacity = Math.min(.75, s.mat.opacity + .02) * (e.stun > 0 ? .4 : 1) + Math.sin(time * 9 + s.off * 5) * .05;
  }
}
function clearStrings() { for (const s of strings) scene.remove(s.l); strings = []; }
// Kites circle high, out of reach, and look. Their gaze is a violet ring on the floor that follows Ode a step behind:
// stand in it too long and the kite tells Hollis (a Stilled is called to the spot, the hold tightens), then it stoops.
// Only low (stooping, or knocked out of the air by a Flare) can it be struck.
function kiteAI(e, dt, playing) {
  const a = e.a; e.kx *= Math.pow(.002, dt); e.kz *= Math.pow(.002, dt); burnFrame(e, dt);
  if (!a.gz) { a.gz = gazeMark(scene, a.x, a.z, .9); e.gzx = a.x; e.gzz = a.z; e.watch = 0; e.st = 'circle'; e.ang = Math.atan2(a.x - pa.x, a.z - pa.z); e.cd = 2.5 + Math.random() * 2; }
  const steer = (tx, tz, sp) => { const dx = tx - a.x, dz = tz - a.z, m = Math.hypot(dx, dz) || 1, v = Math.min(sp, m * 3); a.vx += (dx / m * v - a.vx) * Math.min(1, dt * 3); a.vz += (dz / m * v - a.vz) * Math.min(1, dt * 3); };
  let gaze = 0;
  if (e.stun > 0) { e.stun -= dt; e.hidden = false; a.mode = 'down'; a.ty = .75; a.vx *= .9; a.vz *= .9; if (e.stun <= 0) { e.st = 'climb'; e.stT = 1; } }
  else if (playing) {
    if (e.st === 'circle') {
      a.mode = ''; a.ty = 2.9; e.hidden = a.y > 2.1; e.ang += dt * .65 * e.strafe; steer(pa.x + Math.sin(e.ang) * 3.3, pa.z + Math.cos(e.ang) * 3.3, 5);
      const dx = pa.x - e.gzx, dz = pa.z - e.gzz, m = Math.hypot(dx, dz) || 1, st = Math.min(m, 2.4 * dt); e.gzx += dx / m * st; e.gzz += dz / m * st;
      e.watch = m < .85 ? e.watch + dt * (pl.feather ? .5 : 1) : Math.max(0, e.watch - dt * .6); gaze = 1; e.cd -= dt;
      if (e.watch >= 1.4) { // seen
        e.watch = 0; hint('kite'); A.tone(1500, .35, 'sawtooth', .04, 2600); A.tone(1100, .4, 'square', .02, 1900); texts.push({ x: pa.x, y: 2.6, z: pa.z, t: 1.3, s: 'SEEN', c: '#c9a8ff', big: true });
        if (run) run.hold = Math.min(.95, (run.hold || 0) + .1);
        if (ents.filter(o => !o.dying).length + tele.length < 11) tele.push({ x: clamp(e.gzx, -HN + 1, HN - 1), z: clamp(e.gzz, -HN + 1, HN - 1), t: 1, type: 'f', m: sealMark(scene, e.gzx, e.gzz, .2, 0xa24cff) });
        e.cd = 0;
      }
      if (e.cd <= 0) { const dx2 = pa.x - a.x, dz2 = pa.z - a.z, m2 = Math.hypot(dx2, dz2) || 1; e.st = 'dive'; e.dx = dx2 / m2; e.dz = dz2 / m2; e.stT = (m2 + 2.6) / 8; e.hitP = 0; S.windup('v', .35); A.tone(700, .5, 'sawtooth', .03, -400); }
    } else if (e.st === 'dive') {
      a.mode = 'dive'; a.ty = 1.05; e.hidden = false; a.vx = e.dx * 8; a.vz = e.dz * 8; e.stT -= dt;
      if (!e.hitP && a.y < 1.7 && Math.hypot(pa.x - a.x, pa.z - a.z) < .85) { e.hitP = 1; hurtPlayer(e.dmg, 'a kite'); }
      if (e.stT <= 0) { e.st = 'low'; e.stT = 1.3; }
    } else if (e.st === 'low') { a.mode = ''; a.ty = 1.25; e.hidden = false; a.vx *= Math.pow(.3, dt); a.vz *= Math.pow(.3, dt); e.stT -= dt; if (e.stT <= 0) { e.st = 'climb'; e.stT = 1; } }
    else if (e.st === 'climb') { a.mode = 'climb'; a.ty = 2.9; e.hidden = a.y > 2.1; e.stT -= dt; steer(pa.x + Math.sin(e.ang) * 3.3, pa.z + Math.cos(e.ang) * 3.3, 4); if (e.stT <= 0) { e.st = 'circle'; e.cd = 4 + Math.random() * 2.5; e.gzx = a.x; e.gzz = a.z; } }
    else e.st = 'circle';
  }
  a.vx += e.kx * dt * 4; a.vz += e.kz * dt * 4;
  { const g = a.gz, w = clamp(e.watch / 1.4, 0, 1), on = gaze && !e.hidden ? .25 : gaze ? .3 + w * .6 : 0; g.material.opacity += (on - g.material.opacity) * Math.min(1, dt * 6); g.position.set(e.gzx, .03, e.gzz); g.scale.setScalar(.95 - w * .35); g.visible = g.material.opacity > .02; }
  { const L = e.stun > 0 || e.st === 'low' ? HN - .9 : HN + 2; // high up it may circle out over the walls; brought down, it has to be somewhere Ode can reach
    if (L < HN) { a.x += (clamp(a.x, -L, L) - a.x) * Math.min(1, dt * 6); a.z += (clamp(a.z, -L, L) - a.z) * Math.min(1, dt * 6); } a.x = clamp(a.x, -HN - 2, HN + 2); a.z = clamp(a.z, -HN - 2, HN + 2); }
  a.update(dt); flashUpd(a, dt); react(e, dt);
}
// Hollis: rings and volleys like Orsolo, plus the hum drawn as lines across the floor; kites and the Honoured when hurt,
// and at the last, Vesper comes on its own.
// Mereth's lantern stays above ground while she is under it, swinging over the mark that hunts Ode
function burrowLamp(e) {
  if (e.lan) return; const g = new THREE.Group(), ch = new THREE.Group(); g.add(ch); ch.position.y = 2.1;
  const add = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; ch.add(m); return m; };
  add(new THREE.CylinderGeometry(.008, .008, .5, 4), basic(0x8a6a30, .9), -.25); add(new THREE.CylinderGeometry(.05, .09, .05, 8), basic(0x6a5020, 1), -.5); add(new THREE.CylinderGeometry(.075, .075, .2, 8, 1, true), basic(0xffb060, .28, true), -.63); add(new THREE.CylinderGeometry(.09, .06, .04, 8), basic(0x6a5020, 1), -.75);
  const fl = add(new THREE.SphereGeometry(.045, 8, 6), basic(0xff5a30, 1, true), -.63), halo = add(new THREE.SphereGeometry(.42, 10, 8), basic(0xff4020, .1, true), -.63);
  g.position.set(e.cx, 0, e.cz); scene.add(g); e.lan = { g, ch, fl, halo, sw: 0, sv: 0, px: e.cx, pz: e.cz, t: 0 };
}
function burrowLampUpd(e, dt, lock) {
  const L = e.lan; if (!L) return; L.t += dt; const vx = (e.cx - L.px) / Math.max(dt, 1e-3), vz = (e.cz - L.pz) / Math.max(dt, 1e-3); L.px = e.cx; L.pz = e.cz;
  L.g.position.set(e.cx, 0, e.cz); L.g.rotation.y = Math.atan2(vx, vz) || L.g.rotation.y; const tgt = -Math.min(.6, Math.hypot(vx, vz) * .09) + Math.sin(L.t * 2.1) * .1;
  L.sv += (tgt - L.sw) * dt * 22; L.sv *= 1 - Math.min(1, dt * 2.5); L.sw += L.sv * dt; L.ch.rotation.x = L.sw; L.ch.rotation.z = Math.sin(L.t * 1.6) * .07;
  L.ch.position.y = 2.1 - (lock ? Math.min(.5, (L.lk = (L.lk || 0) + dt * 2)) : (L.lk = 0)); const k = (lock ? 1.3 + .5 * Math.sin(time * 40) : .85) + .15 * Math.sin(L.t * 17); L.fl.scale.set(k, 1.6 * k, k); L.halo.material.opacity = .06 + .05 * k;
}
function burrowLampOff(e) { if (e.lan) { scene.remove(e.lan.g); e.lan = null; } }
function clearLines(e) { if (e && e.lines) { e.lines.forEach(l => scene.remove(l.m)); e.lines = null; } }
// ---- boss arena effects: rings with a gap, the dark and its pools of light, walls of hush, the star, the stillness closing in ----
let bfx = { gaps: [], dark: null, sweeps: [], star: null, zones: [], orbs: [], beam: null, lines: [] };
const DARK_F = `uniform vec4 uL[4]; uniform float uA; varying vec2 vW;
void main(){ float lit = 0.; for (int i = 0; i < 4; i++) { float d = length(vW - uL[i].xy); lit = max(lit, 1. - smoothstep(uL[i].z - .7, uL[i].z, d)); }
  gl_FragColor = vec4(.02, .01, .05, uA * (1. - lit)); }`;
function addGapRing(x, z, sp, max, dmg, gapA, gw) { // a ring of hush with one gap in it; gapA in the game's own angle (atan2(dx, dz))
  const th = gapA - Math.PI / 2, m = soundRing(scene, 'toll', x, z); m.material.uniforms.uG.value = th; m.material.uniforms.uW.value = gw; m.renderOrder = 2; // a bell's note with a piece broken out of it
  const gm = new THREE.Mesh(new THREE.RingGeometry(.9, 1.03, 24, 1, th - gw, 2 * gw), basic(0x3fd6c8, .7, true)); gm.rotation.x = -Math.PI / 2; gm.position.set(x, .045, z); gm.scale.setScalar(.01); scene.add(gm);
  bfx.gaps.push({ x, z, r: .1, sp, max, dmg, gapA, gw, m, gm, hit: 0 });
}
function startDark(pools = 3) {
  stopDark(); const mat = new THREE.ShaderMaterial({ uniforms: { uL: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uA: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: DARK_F });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2 * HN + 2, 2 * HN + 2), mat); plane.rotation.x = -Math.PI / 2; plane.position.y = .05; plane.renderOrder = 1; scene.add(plane);
  const P = []; for (let i = 0; i < pools; i++) { const [x, z] = floorPt(3, 1.2), rim = flat(ringGeo, basic(0xffc070, .5, true), x, z, 2.3); P.push({ x, z, tx: x, tz: z, r: 2.3, rim }); }
  bfx.dark = { plane, mat, P, a: 0, ta: .9, t: 5, out: 0, tick: 0 }; hint('dark');
}
function stopDark() { if (bfx.dark) { bfx.dark.ta = 0; bfx.dark.dying = 1; } }
function addSweep(delay, gx) { // a wall of hush across the court, marching south, one gap in it
  const g = new THREE.Group(); scene.add(g); const gw = 1.35, mk = (x0, x1) => { if (x1 - x0 < .1) return; const q = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, .7), basic(0xb27bff, .2, true)); q.rotation.x = -Math.PI / 2; q.position.set((x0 + x1) / 2, .06, 0); g.add(q);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 2.3), basic(0xc0a0ff, .12, true)); wall.material.map = veilTex((x1 - x0) / 1.15); wall.position.set((x0 + x1) / 2, 1.15, 0); wall.material.side = THREE.DoubleSide; g.add(wall); };
  mk(-HN, gx - gw); mk(gx + gw, HN); const mark = flat(ringGeo, basic(0x3fd6c8, .8, true), gx, -HN + 1, gw * .9); g.position.z = -HN + .6;
  bfx.sweeps.push({ g, mark, gx, gw, z: -HN + .6, delay, tele: 1.1, sp: 3.4, hit: 0 }); hint('sweep');
}
function clearBossFx() {
  for (const r of bfx.gaps) { scene.remove(r.m); scene.remove(r.gm); } if (bfx.dark) { scene.remove(bfx.dark.plane); bfx.dark.P.forEach(p => scene.remove(p.rim)); }
  for (const w of bfx.sweeps) { scene.remove(w.g); scene.remove(w.mark); } for (const Z of bfx.zones) { scene.remove(Z.m); if (Z.rim) scene.remove(Z.rim); } bfx.orbs.forEach(o => scene.remove(o.m)); if (bfx.beam) scene.remove(bfx.beam.m); bfx.lines.forEach(l => scene.remove(l));
  bfx = { gaps: [], dark: null, sweeps: [], star: null, zones: [], orbs: [], beam: null, lines: [] }; if (pl) pl.dark = false;
}
function bossFxFrame(dt) {
  fxExtra(dt);
  if (room && room.bossBells) for (const B of room.bossBells) { B.amp = (B.amp || 0) * Math.exp(-dt * 1.1); B.piv.rotation.z = Math.sin(time * 6.5) * B.amp; }
  for (const r of bfx.gaps) {
    r.r += r.sp * dt; soundRingSet(r.m, r.r, time, Math.min(1, (r.max - r.r) * .45)); r.gm.scale.setScalar(r.r);
    const dd = Math.hypot(pa.x - r.x, pa.z - r.z); if (!r.hit && Math.abs(dd - r.r) < .42 && Math.abs(wrapA(Math.atan2(pa.x - r.x, pa.z - r.z) - r.gapA)) > r.gw * .8) { r.hit = 1; hurtPlayer(r.dmg, boss ? ED[boss.t].name : 'Cantor Orsolo'); }
  }
  bfx.gaps = bfx.gaps.filter(r => { if (r.r >= r.max) { scene.remove(r.m); scene.remove(r.gm); return false; } return true; });
  const D = bfx.dark; if (pl) pl.dark = false;
  if (D) {
    D.a += (D.ta - D.a) * Math.min(1, dt * 1.5); D.mat.uniforms.uA.value = D.a;
    if (D.still) { const S0 = D.P[0]; S0.r = D.still.R; }
    else { D.t -= dt; if (D.t <= 0) { D.t = 6.5; for (const p of D.P) { [p.tx, p.tz] = floorPt(3, 1.2); } } }
    D.P.forEach((p, i) => { if (!D.still && !(D.torch && i === 0)) { const k = Math.hypot(p.tx - p.x, p.tz - p.z); if (k > .05) { const st = Math.min(k, 1.7 * dt); p.x += (p.tx - p.x) / k * st; p.z += (p.tz - p.z) / k * st; } }
      p.rim.position.set(p.x, .06, p.z); p.rim.scale.setScalar(p.r); p.rim.material.opacity = .5 * D.a; D.mat.uniforms.uL.value[i].set(p.x, p.z, p.r, 0); });
    const inLight = D.P.some(p => Math.hypot(pa.x - p.x, pa.z - p.z) < p.r - .2);
    if (!inLight && D.a > .5) { D.out += dt; pl.dark = D.out > .5; if (D.out > (D.still ? .3 : 1)) { D.tick -= dt; if (D.tick <= 0) { D.tick = .7; hurtPlayer(D.still ? 6 : 4, D.still ? 'the stillness' : 'the dark', true); pa.seize = Math.max(pa.seize, .5); } } } else { D.out = 0; D.tick = 0; }
    if (D.dying && D.a < .02) { scene.remove(D.plane); D.P.forEach(p => scene.remove(p.rim)); bfx.dark = null; }
  }
  for (const w of bfx.sweeps) {
    if (w.delay > 0) { w.delay -= dt; w.g.visible = false; w.mark.visible = false; continue; } w.g.visible = w.mark.visible = true;
    if (w.tele > 0) { w.tele -= dt; w.g.children.forEach((q, i) => q.material.opacity = (i % 2 ? .2 : .08) + .25 * Math.sin(time * 20) ** 2); w.mark.position.z = w.z + .8; continue; }
    w.z += w.sp * dt; w.g.position.z = w.z; w.mark.position.z = w.z + .8; w.g.children.forEach((q, i) => q.material.opacity = i % 2 ? .7 : .5);
    if (!w.hit && Math.abs(pa.z - w.z) < .45 && Math.abs(pa.x - w.gx) > w.gw * .85 && pa.dashT <= 0) { w.hit = 1; hurtPlayer(boss ? boss.dmg * 1.1 : 12, 'Cantor Orsolo'); }
    if (Math.random() < dt * 30) burst(rnd(-HN, HN), .3, w.z, 1, [.75, .5, 1], .6, 1.5, .4);
  }
  bfx.sweeps = bfx.sweeps.filter(w => { if (w.z > HN + .5) { scene.remove(w.g); scene.remove(w.mark); return false; } return true; });
  if (bfx.star) { const T = bfx.star; T.t -= dt; for (const i of T.L) { const mp = room.hepta[i].m.material.map; if (mp && T.t > 0) mp.offset.y -= dt * (1.2 + (1 - T.t / T.T) * 6); } // the hum runs along the lit strings, faster as it comes
    for (const i of T.L) room.hepta[i].m.material.opacity = T.t > 0 ? .07 + (1 - T.t / T.T) * .55 + Math.sin(time * 30) * .05 : Math.max(.07, room.hepta[i].m.material.opacity - dt * 1.5);
    if (T.t <= 0 && !T.done) { T.done = 1; for (const i of T.L) { const h = room.hepta[i], dx = h.x1 - h.x0, dz = h.z1 - h.z0, L2 = dx * dx + dz * dz, u = clamp(((pa.x - h.x0) * dx + (pa.z - h.z0) * dz) / L2, 0, 1), px = h.x0 + dx * u, pz = h.z0 + dz * u;
        if (Math.hypot(pa.x - px, pa.z - pz) < .6 && pa.dashT <= 0 && !T.hit) { T.hit = 1; hurtPlayer(T.dmg, 'Hollis'); } for (let k = 0; k <= 8; k++) burst(h.x0 + dx * k / 8, .2, h.z0 + dz * k / 8, 2, [.75, .5, 1], 1.4, 2.2, .5); }
      addShake(.14); S.slam(); }
    if (T.t < -1) bfx.star = null; }
}
function summonHonoured(n, moths) { for (let i = 0; i < n; i++) { const [x, z] = floorPt(1.5, .6); const ty = moths && i % 2 ? 'v' : 'f'; tele.push({ x, z, t: 1.2, type: ty, stone: ty === 'f' ? raiseStone(x, z) : null, m: sealMark(scene, x, z, .2, 0xa24cff) }); } lore('lo_honoured'); }
function dropPuppets(n) { // Hollis lets go of the strings, and the Stilled hung round the edge of the Spire drop and come for Ode
  const left = (room.puppets || []).filter(p => !p.dropped); for (let i = 0; i < n && left.length; i++) { const p = left.splice(ri(left.length), 1)[0]; p.dropped = 1; p.o.visible = false; const x = p.x * .84, z = p.z * .84;
    burst(p.x, 1.6, p.z, 16, C_INK, 1.5, 1, .6); tele.push({ x, z, t: .9, type: 'f', honoured: true, m: sealMark(scene, x, z, .2, 0xb27bff) }); }
}
function hollisRise(e) { // up out of reach on his strings; three anchors hold him; the stillness closes in from the edges
  e.st = 'rise'; e.inv = 999; e.hidden = true; e.vuln = 0; e.riseT = 0; e.shootT = 1.6; e.a.slots = []; e.a.play('strung', { snap: true });
  const spots = [1, 4, 6].map(i => { const an = i / 8 * 6.283 + .39 + rnd(-.2, .2); return [Math.sin(an) * 7.2, -1 + Math.cos(an) * 7.2]; });
  e.anchors = spots.map(([x, z]) => { const an = mkEnemy('x', x, z); an.maxhp = an.hp = 30 + run.room * 4; ents.push(an); burst(x, 1.5, z, 20, [.75, .5, 1], 2, 2, .6); return an; });
  e.tethers = e.anchors.map(() => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xc9a8ff, transparent: true, opacity: .9 })); l.frustumCulled = false; scene.add(l); return l; });
  startDark(1); bfx.dark.still = { R: 11.5 }; bfx.dark.ta = .7; const p0 = bfx.dark.P[0]; p0.x = p0.tx = 0; p0.z = p0.tz = -1; p0.rim.material.color.setHex(0xc9a8ff);
  showBanner('', '"Then I will hold the whole city still myself."  · Hollis'); hint('rise'); S.toll(1.4); A.tone(44, 2.6, 'sawtooth', .08, -6); addShake(.25); rum(500, .7, .3);
}
function hollisFall(e) {
  e.st = 'fallen'; e.stT = 4.5; e.inv = 0; e.hidden = false; e.vuln = 4.5; e.riseCd = 15; e.a.slots = []; e.a.play('stagger', { snap: true, speed: .6 });
  (e.tethers || []).forEach(l => scene.remove(l)); e.tethers = null; stopDark(); hitstop = .12; addShake(.3); punch(e.a.x, e.a.z, .6, .5); S.slam(); rum(400, .9, .4);
  texts.push({ x: e.a.x, y: 2.8, z: e.a.z, t: 1.6, s: 'OPEN', c: '#3fd6c8', big: true }); showBanner('', 'The strings are cut. He is down. Strike now.');
}
// each Cantor casts with their own hands. Same beats as `cast` and `point`; a state can name its own, otherwise they take turns
const SIG = { k: { cast: ['intone', 'decree'], point: ['usher'] }, e: { cast: ['haul', 'weigh'], point: ['tug', 'flick'], st: { toll: 'tug', peal: 'haul', drop: 'haul', stomp: 'weigh' } },
  m: { cast: ['lanternUp', 'lanternSwing'], point: ['beckon'] }, c: { cast: ['weigh', 'haul'], point: ['flick', 'usher'], st: { pour: 'flick', coat: 'weigh' } }, a: { cast: ['intone', 'weigh'], point: ['beckon', 'usher'], st: { lance: 'usher' } }, i: { cast: ['decree', 'conduct'], point: ['flick', 'usher'], st: { rap: 'flick' } }, h: { cast: ['puppeteer', 'conduct'], point: ['pluck'], st: { star: 'puppeteer', reel: 'pluck' } } };
function sig(e, base) { const S0 = SIG[e.t]; if (!S0) return base; const by = S0.st && S0.st[e.st]; if (by && S0[base].includes(by)) return by; const L0 = S0[base]; e.sigN = e.sigN || 0; return L0[e.sigN++ % L0.length]; }
function updHollis(e, dt, d, ax, az) {
  const a = e.a, ph = e.hp / e.maxhp, sp = ph < .33 ? 1.45 : ph < .66 ? 1.2 : 1; let vx = 0, vz = 0;
  if (e.st === 'intro') { faceTo(a, pa.x, pa.z, dt, 2); if (e.stT <= 0) { e.st = 'idle'; e.cd = 1; e.phase = 1; document.body.classList.remove('cine'); $('boss').classList.remove('hidden'); a.play(sig(e, 'cast'), { speed: 1.2 }); } e.moveX = e.moveZ = 0; return; }
  if (e.inv > 0 && e.st !== 'rise') e.inv -= dt; if (e.vuln > 0) e.vuln -= dt;
  a.control = .95; a.echoAmt = Math.max(.4, (a.echoAmt || 0) - dt * .5);
  const call = (n, type, stone) => { for (let i = 0; i < n; i++) { const an = i / n * 6.283 + Math.random(), x = clamp(pa.x + Math.sin(an) * 4.5, -HN + 1.5, HN - 1.5), z = clamp(pa.z + Math.cos(an) * 4.5, -HN + 1.5, HN - 1.5); tele.push({ x, z, t: 1.2, type, stone: stone ? raiseStone(x, z) : null, m: sealMark(scene, x, z, .2, 0xa24cff) }); } };
  if (!e.ph2 && ph < .66) { e.ph2 = 1; e.phase = 2; e.inv = 2; e.st = 'idle'; e.cd = 2; clearLines(e); dropPuppets(3); call(2, 'w'); call(1, 'f', true); a.echoAmt = 1.6; showBanner('', '"Kites. Show me where the light is."  · Hollis'); A.tone(55, 2, 'sawtooth', .08, -10); addShake(.2); lore('lo_kite'); }
  if (!e.ph3 && ph < .33) {
    e.ph3 = 1; e.phase = 3; clearLines(e); dropPuppets(3); call(1, 'w'); if (run) run.hold = Math.min(.95, (run.hold || 0) + .15);
    hollisRise(e);
    setTimeout(() => { if (state === 'play' && boss === e && !vesper) { pl.vg = 1; callVesper(); showBanner('', 'Teal fire over the Spire. Vesper came for you.'); } }, 2600);
  }
  if (e.st === 'rise') { // hanging from the anchors: out of reach, firing slow rings of shot, the stillness closing in
    a.sink = Math.max(-3, (a.sink || 0) - dt * 2.5); faceTo(a, pa.x, pa.z, dt, 2); a.echoAmt = 1.4;
    (e.tethers || []).forEach((l, i) => { const an = e.anchors[i], P = l.geometry.attributes.position; P.setXYZ(0, a.x, 3.4 - (a.sink || 0), a.z); P.setXYZ(1, an.a.x, 1.8, an.a.z); P.needsUpdate = true; l.visible = !an.dying; });
    e.shootT -= dt; if (e.shootT <= 0) { e.shootT = 2.3; const k = 10; for (let i = 0; i < k; i++) fireShot(a.x, a.z, i / k * 6.283 + time, 3.4, e.dmg * .7, 'Hollis'); S.shot(); }
    const D = bfx.dark; if (D && D.still) { D.still.R -= dt * .5; if (D.still.R < 2.6) { D.still.R = 11.5; hurtPlayer(18, 'the stillness'); addShake(.3); showBanner('', '"Still. Be still."'); } }
    if (e.anchors.every(n => n.dying || n.hp <= 0)) { a.sink = 0; hollisFall(e); }
    e.moveX = e.moveZ = 0; return;
  }
  if (e.st === 'fallen') { a.sink = 0; a.seize = .8; if (e.stT <= 0) { e.st = 'idle'; e.cd = .8; a.play(sig(e, 'cast'), { speed: 1 }); } e.moveX = e.moveZ = 0; return; }
  if (e.phase === 3 && e.st === 'idle' && (e.riseCd -= dt) <= 0 && ph > .08) { hollisRise(e); e.moveX = e.moveZ = 0; return; }
  if (e.st === 'idle') {
    if (d > 5) { vx = ax * 2.2; vz = az * 2.2; } else if (d < 2.6) { vx = -ax * 1.8; vz = -az * 1.8; } else faceTo(a, pa.x, pa.z, dt, 3);
    if (e.cd <= 0) {
      const pats = ph < .33 ? ['lines', 'star', 'reel', 'ring', 'volley', 'star', 'tele', 'lines'] : ph < .66 ? ['star', 'lines', 'volley', 'reel', 'star', 'ring', 'tele'] : ['ring', 'volley', 'lines', 'tele', 'volley'];
      e.st = pats[e.pat++ % pats.length]; e.n = 0;
      if (e.st === 'ring') { e.stT = .8 / sp; a.play(sig(e, 'cast'), { speed: .7 / e.stT }); S.windup('k', e.stT); }
      else if (e.st === 'reel') { e.stT = .55; a.play(sig(e, 'point'), { speed: .5 }); S.windup('b', .55); }
      else if (e.st === 'tele') e.stT = .5;
      else if (e.st === 'star') { // light some of the star's lines, then run the hum through them
        const all = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - .5), n = ph < .33 ? 5 : 3, T = 1.15 / Math.min(1.2, sp); bfx.star = { L: all.slice(0, n), t: T, T, dmg: e.dmg * 1.2 }; e.stT = T + .2; a.play(sig(e, 'cast'), { speed: .8 / T }); S.windup('k', T); hint('star');
      }
      else if (e.st === 'lines') { // three (five, later) strips of the hum across the floor, aimed through Ode
        const k = ph < .33 ? 5 : 3, base = Math.atan2(pa.x - a.x, pa.z - a.z); e.lines = []; e.stT = .95 / Math.min(1.25, sp); a.play(sig(e, 'cast'), { speed: .8 / e.stT }); S.windup('k', e.stT);
        for (let i = 0; i < k; i++) { const an = base + (i - (k - 1) / 2) * .42, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 13), basic(0xb27bff, .15, true)); m.rotation.set(-Math.PI / 2, 0, an); m.position.set(a.x + Math.sin(an) * 6.5, .04, a.z + Math.cos(an) * 6.5); m.renderOrder = 1; scene.add(m); e.lines.push({ m, an, x: a.x, z: a.z }); }
      } else e.stT = 0;
    }
  } else if (e.st === 'ring') {
    a.seize = Math.min(.5, a.seize + dt * 2); faceTo(a, pa.x, pa.z, dt, 4);
    if (e.stT <= 0) { addRing(a.x, a.z, .3, 5.2 * sp, 10.5, e.dmg * 1.3); if (ph < .66) addRing(a.x, a.z, -1.4, 5.2 * sp, 10.5, e.dmg * 1.3); addShake(.14); S.ring(); rum(140, .5, .2); a.burst = 1.2; e.st = 'idle'; e.cd = 1.4 / sp; }
  } else if (e.st === 'volley') {
    faceTo(a, pa.x, pa.z, dt, 4);
    if (e.stT <= 0) { const k = ph < .66 ? 14 : 11, off = e.n * .2; for (let i = 0; i < k; i++) fireShot(a.x, a.z, i / k * 6.283 + off, 4.2, e.dmg * .8, 'Hollis'); a.play(sig(e, 'point'), { speed: 1.6 }); S.shot(); e.n++; e.stT = .38; if (e.n >= (ph < .33 ? 5 : 3)) { e.st = 'idle'; e.cd = 1.3 / sp; } }
  } else if (e.st === 'lines') {
    faceTo(a, pa.x, pa.z, dt, 2); const u = 1 - Math.max(0, e.stT) / .95; for (const l of e.lines || []) { l.m.material.opacity = .12 + u * .45 + Math.sin(time * 30) * .08 * u; l.m.scale.x = .5 + u * .5; }
    if (e.stT <= 0) {
      for (const l of e.lines || []) {
        const dx = pa.x - l.x, dz = pa.z - l.z, along = dx * Math.sin(l.an) + dz * Math.cos(l.an), perp = Math.abs(dx * Math.cos(l.an) - dz * Math.sin(l.an));
        if (along > 0 && along < 13 && perp < .55 && pa.dashT <= 0) hurtPlayer(e.dmg * 1.2, 'Hollis');
        for (let i = 1; i < 12; i += 1.5) burst(l.x + Math.sin(l.an) * i, .2, l.z + Math.cos(l.an) * i, 2, [.75, .5, 1], 1.5, 2, .5);
      }
      clearLines(e); addShake(.12); S.slam(); e.st = 'idle'; e.cd = 1.1 / sp;
    }
  } else if (e.st === 'star') { faceTo(a, pa.x, pa.z, dt, 2); a.seize = Math.min(.5, a.seize + dt * 2); if (e.stT <= 0) { e.st = 'idle'; e.cd = 1 / sp; }
  } else if (e.st === 'reel') {
    faceTo(a, pa.x, pa.z, dt, 6); a.seize = Math.min(.6, a.seize + dt * 2);
    if (e.stT <= 0) { pl.pull = { t: .9, sp: 6.5, dx: -ax, dz: -az }; texts.push({ x: pa.x, y: 2.9, z: pa.z, t: 1.6, s: '"Come home, Ode."', c: '#d2b4ff', big: false }); rum(300, .6, .3); addShake(.1); hint('pull'); e.st = 'ring'; e.stT = .85; a.play(sig(e, 'cast'), { speed: .7 / .85 }); S.windup('k', .85); }
  } else if (e.st === 'tele') {
    a.echoAmt = 1.6; e.hidden = true; a.group.visible = false;
    if (e.stT <= 0) { const an = Math.random() * 6.28; a.x = clamp(pa.x + Math.sin(an) * 3.2, -HN + 1, HN - 1); a.z = clamp(pa.z + Math.cos(an) * 3.2, -HN + 1, HN - 1); collide(a, e.r, false); a.group.visible = true; e.hidden = false; burst(a.x, 1, a.z, 30, C_INK, 3, 3, .7); e.st = 'lines'; e.n = 0; e.stT = .01; e.cd = 0; e.st = 'idle'; }
  }
  e.moveX = vx; e.moveZ = vz;
}
// ---- shared by Vell and Mereth: marked ground that lands after a count, lantern-orbs that drift after Ode ----
function addZone(kind, x, z, o) { // kind 'disc' (o.r) or 'cone' (o.r, o.an, o.w); lands after o.t seconds for o.dmg
  const geo = kind === 'cone' ? new THREE.CircleGeometry(o.r, 32, o.an - Math.PI / 2 - o.w, 2 * o.w) : new THREE.CircleGeometry(o.r, 32), m = new THREE.Mesh(geo, basic(o.col || 0xa24cff, .1, true)); { const tx = zoneTex(kind, o.src); if (tx) m.material.map = tx; }
  m.rotation.x = -Math.PI / 2; m.position.set(x, .05, z); m.renderOrder = 2; scene.add(m);
  const rim = kind === 'disc' ? flat(ringGeo, basic(o.col || 0xa24cff, .7, true), x, z, o.r) : null;
  bfx.zones.push({ kind, x, z, m, rim, T: o.t, t: o.t, r: o.r, an: o.an, w: o.w, dmg: o.dmg, src: o.src || 'a Cantor', fx: o.fx });
}
function addOrb(x, z, an, dmg) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 10), basic(0xffd890, .95, true)), h = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), basic(0xffb060, .22, true)); m.add(h); m.position.set(x, 1.1, z); scene.add(m);
  bfx.orbs.push({ m, x, z, an, sp: 1.4, t: 5.5, dmg });
}
function popOrb(o, hitP) { scene.remove(o.m); burst(o.x, 1, o.z, 12, [1, .75, .4], 2, 2, .5); if (!hitP) addRing(o.x, o.z, .2, 4, 1.9, o.dmg * .7, false, 'Cantor Mereth'); S.shot(); }
function fxExtra(dt) {
  for (const Z of bfx.zones) {
    Z.t -= dt; const u = 1 - Math.max(0, Z.t) / Z.T; Z.m.material.opacity = .08 + u * .38 + (u > .7 ? Math.sin(time * 40) * .06 : 0); if (Z.rim) Z.rim.scale.setScalar(Z.r * (1.25 - u * .25));
    if (Z.t <= 0 && !Z.done) { Z.done = 1; const dx = pa.x - Z.x, dz = pa.z - Z.z, dd = Math.hypot(dx, dz);
      const hit = Z.kind === 'disc' ? dd < Z.r + .2 : dd < Z.r + .2 && Math.abs(wrapA(Math.atan2(dx, dz) - Z.an)) < Z.w + .08;
      if (hit && pa.dashT <= 0) hurtPlayer(Z.dmg, Z.src); if (Z.fx) Z.fx(Z); else burst(Z.x, .2, Z.z, 18, [.75, .5, 1], 2.5, 2, .5); }
  }
  bfx.zones = bfx.zones.filter(Z => { if (Z.t < -.12) { scene.remove(Z.m); if (Z.rim) scene.remove(Z.rim); return false; } return true; });
  for (const o of bfx.orbs) {
    o.t -= dt; o.sp = Math.min(3.1, o.sp + dt * .8); const want = Math.atan2(pa.x - o.x, pa.z - o.z), dA = wrapA(want - o.an); o.an += clamp(dA, -1.7 * dt, 1.7 * dt);
    o.x += Math.sin(o.an) * o.sp * dt; o.z += Math.cos(o.an) * o.sp * dt; o.m.position.set(o.x, 1.1 + Math.sin(time * 5 + o.t) * .12, o.z);
    if (Math.hypot(pa.x - o.x, pa.z - o.z) < .6 && pa.dashT <= 0) { hurtPlayer(o.dmg, 'Cantor Mereth'); o.t = -1; o.hitP = 1; }
    if (Math.abs(o.x) > HN + 1 || Math.abs(o.z) > HN + 1) o.t = -1;
  }
  bfx.orbs = bfx.orbs.filter(o => { if (o.t <= 0) { popOrb(o, o.hitP); return false; } return true; });
  const B = bfx.beam; if (B) { // Vell's clapper: a long bar of hush swung round the deck
    const e = B.e; B.m.position.set(e.a.x + Math.sin(B.an) * B.L / 2, .06, e.a.z + Math.cos(B.an) * B.L / 2); B.m.rotation.z = B.an;
    if (B.tele > 0) { B.tele -= dt; B.m.material.opacity = .1 + .25 * Math.sin(time * 22) ** 2; }
    else { B.an += B.dir * B.rate * dt; B.t -= dt; B.m.material.opacity = .55; B.cd -= dt; if (Math.random() < dt * 40) { const k = Math.random() * B.L; burst(e.a.x + Math.sin(B.an) * k, .3, e.a.z + Math.cos(B.an) * k, 1, [.8, .6, .4], .8, 1.4, .4); }
      const dx = pa.x - e.a.x, dz = pa.z - e.a.z, along = dx * Math.sin(B.an) + dz * Math.cos(B.an), perp = Math.abs(dx * Math.cos(B.an) - dz * Math.sin(B.an));
      if (B.cd <= 0 && along > 0 && along < B.L && perp < .55 && pa.dashT <= 0) { B.cd = .8; hurtPlayer(B.dmg, 'Cantor Vell'); }
      if (B.t <= 0 || e.dying) { scene.remove(B.m); bfx.beam = null; } }
  }
}
function turretFrame(e, dt) { // one of Mereth's lantern stones: it shields her, and it throws light at Ode
  const M = boss && (boss.t === 'm' || boss.t === 'c') ? boss : null; if (!M || e.dying) { if (e.teth) { scene.remove(e.teth); e.teth = null; } return; }
  if (e.teth) { const P = e.teth.geometry.attributes.position; P.setXYZ(0, e.a.x, 1.7, e.a.z); P.setXYZ(1, M.a.x, 1.4 - (M.a.sink || 0), M.a.z); P.needsUpdate = true; e.teth.visible = !!M.shielded; }
  e.tcd = (e.tcd ?? 1.2 + Math.random() * 1.6) - dt; if (e.tcd <= 0 && M.st !== 'trans') { e.tcd = 2.8; const an = Math.atan2(pa.x - e.a.x, pa.z - e.a.z), src = M.t === 'c' ? 'Cantor Corra' : 'Cantor Mereth'; for (let k = -1; k <= 1; k++) { fireShot(e.a.x, e.a.z, an + k * .3, 3.4, M.dmg * .6, src); if (M.t === 'c') shots[shots.length - 1].glaze = 1; } S.shot(); e.a.flash = .6; }
}
const cantIntro = (e, dt) => { const a = e.a; faceTo(a, pa.x, pa.z, dt, 2); if (e.stT <= 0) { e.st = 'idle'; e.cd = 1; e.phase = 1; document.body.classList.remove('cine'); $('boss').classList.remove('hidden'); a.play(sig(e, 'cast'), { speed: 1.2 }); } e.moveX = e.moveZ = 0; };
const clearShots = () => { shots.forEach(s => { scene.remove(s.m); scene.remove(s.h); }); shots = []; rings.forEach(r => scene.remove(r.m)); rings = []; };
// Cantor Vell, the Ringer: a brawler who swings his hand bell like a mace and rings the four great bells of the belfry from across the deck
function updVell(e, dt, d, ax, az) {
  const a = e.a, ph = e.hp / e.maxhp; let vx = 0, vz = 0;
  if (e.st === 'intro') return cantIntro(e, dt);
  if (e.inv > 0) e.inv -= dt; if (e.vuln > 0) e.vuln -= dt;
  const bells = (room && room.bossBells) || [];
  if ((e.phase || 1) === 1 && ph < .66) { // he tears the ropes loose: bells start falling out of the rafters, and the Bellwardens come up the stairs
    e.phase = 2; e.st = 'trans'; e.stT = 2; e.inv = 2; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .5 }); clearShots(); a.echoAmt = 1.3; bells.forEach(B => B.amp = .7); a.regPhase && a.regPhase(2);
    showBanner('', '"Louder, then. Let the whole yard come down on you."  · Vell'); S.toll(1.4); addShake(.22); rum(400, .6, .3);
    setTimeout(() => { if (boss === e && state === 'play') for (const [x, z] of [[-5.5, 3], [5.5, 3]]) tele.push({ x, z, t: 1.2, type: 'b', m: sealMark(scene, x, z, .2, 0xa24cff) }); }, 900);
  }
  if (e.phase === 2 && ph < .33) { // all four bells at once, and the clapper swung round the deck
    e.phase = 3; e.st = 'trans'; e.stT = 2.2; e.inv = 2.2; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .45 }); clearShots(); a.echoAmt = 1.5; bells.forEach(B => B.amp = .9); a.regPhase && a.regPhase(3);
    showBanner('', '"All of them now. All at once. Do you hear it, Ode?"  · Vell'); S.toll(1.6); A.tone(52, 2.2, 'sawtooth', .07, -8); addShake(.28); rum(500, .7, .3); punch(a.x, a.z, 2, .6);
  }
  if (e.st === 'trans') { faceTo(a, pa.x, pa.z, dt, 1.5); a.seize = .6; if (e.stT <= 0) { e.st = 'idle'; e.cd = .6; } e.moveX = e.moveZ = 0; return; }
  a.echoAmt = Math.max(0, (a.echoAmt || 0) - dt * .6);
  const sp = e.phase === 3 ? 1.3 : e.phase === 2 ? 1.12 : 1;
  if (e.st === 'idle') {
    if (d > 2.6) { vx = ax * 2.3 * sp; vz = az * 2.3 * sp; } else faceTo(a, pa.x, pa.z, dt, 4);
    if (e.cd <= 0) {
      const pats = e.phase === 3 ? ['peal', 'clap', 'beam', 'drop', 'clap', 'toll', 'beam', 'stomp'] : e.phase === 2 ? ['clap', 'drop', 'toll', 'clap', 'stomp', 'drop'] : ['clap', 'toll', 'clap', 'stomp', 'toll'];
      e.st = pats[e.pat++ % pats.length]; e.n = 0; if ((e.st === 'toll' || e.st === 'peal') && !bells.length) e.st = 'stomp';
      if (e.st === 'clap') { // the hand bell swung in an arc in front of him; the arc is marked on the floor first
        e.stT = .75 / sp; const an = Math.atan2(pa.x - a.x, pa.z - a.z); e.an = an; addZone('cone', a.x, a.z, { r: 4.2, an, w: .62, t: e.stT, dmg: e.dmg * 1.35, src: 'Cantor Vell', col: 0xffa060, fx: Z => { burst(Z.x + Math.sin(Z.an) * 2.4, .3, Z.z + Math.cos(Z.an) * 2.4, 24, [.9, .65, .35], 3, 2, .5); S.slam(); addShake(.14); } });
        a.play(sig(e, 'point'), { speed: .6 / e.stT }); S.windup('b', e.stT);
      } else if (e.st === 'stomp') { e.stT = .7 / sp; a.play(sig(e, 'cast'), { speed: .7 / e.stT }); S.windup('k', e.stT); }
      else if (e.st === 'toll') { e.bell = bells[ri(bells.length)]; e.stT = .95 / Math.min(1.2, sp); a.play(sig(e, 'point'), { speed: .55 / e.stT }); S.windup('b', e.stT); }
      else if (e.st === 'drop') { e.stT = .45; a.play(sig(e, 'cast'), { speed: 1 }); }
      else if (e.st === 'peal') { e.order = bells.slice().sort(() => Math.random() - .5); e.stT = .8; a.play(sig(e, 'cast'), { speed: .9 }); S.windup('k', .8); }
      else if (e.st === 'beam') { e.stT = 4.2; const an = Math.atan2(pa.x - a.x, pa.z - a.z) + (Math.random() < .5 ? 1.2 : -1.2), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 10.5), basic(0xffa060, .1, true)); m.rotation.set(-Math.PI / 2, 0, an); m.renderOrder = 2; scene.add(m);
        if (bfx.beam) scene.remove(bfx.beam.m); bfx.beam = { e, m, an, L: 10.5, dir: Math.random() < .5 ? 1 : -1, rate: 1.25, tele: 1, t: 3, cd: 0, dmg: e.dmg * 1.1 }; a.play(sig(e, 'cast'), { speed: .5 }); S.windup('k', 1); hint('clapper'); }
      else e.stT = 0;
    }
  } else if (e.st === 'clap') { a.seize = Math.min(.5, a.seize + dt * 2); if (e.stT <= 0) { a.burst = 1.2; e.n++; if (e.phase > 1 && e.n < 2) { const an = Math.atan2(pa.x - a.x, pa.z - a.z); e.stT = .55; addZone('cone', a.x, a.z, { r: 4.2, an, w: .62, t: .55, dmg: e.dmg * 1.35, src: 'Cantor Vell', col: 0xffa060, fx: Z => { burst(Z.x + Math.sin(Z.an) * 2.4, .3, Z.z + Math.cos(Z.an) * 2.4, 24, [.9, .65, .35], 3, 2, .5); S.slam(); addShake(.14); } }); a.play(sig(e, 'point'), { speed: 1.1 }); } else { e.st = 'idle'; e.cd = 1.2 / sp; } } }
  else if (e.st === 'stomp') { a.seize = Math.min(.5, a.seize + dt * 2); if (e.stT <= 0) { addRing(a.x, a.z, .3, 5.4, 8.5, e.dmg * 1.2); if (e.phase > 1) addRing(a.x, a.z, -1.4, 5.4, 8.5, e.dmg * 1.2); S.ring(); addShake(.16); crackFx(a.x, a.z, 1.4); e.st = 'idle'; e.cd = 1.3 / sp; } }
  else if (e.st === 'toll') {
    const B = e.bell; faceTo(a, B.x, B.z, dt, 5); B.amp = Math.min(.55, (B.amp || 0) + dt * .5);
    if (e.stT <= 0) { addGapRing(B.x, B.z, 5.2 * Math.min(1.2, sp), 28, e.dmg * 1.2, Math.atan2(pa.x - B.x, pa.z - B.z) + rnd(-.9, .9), .45); B.amp = .7; S.toll(1.2); addShake(.15); burst(B.x, 3, B.z, 20, [.9, .65, .35], 2.5, 2, .6);
      if (e.phase > 1 && !e.n) { e.n = 1; e.bell = bells.filter(b => b !== B)[ri(bells.length - 1)]; e.stT = .85; a.play(sig(e, 'point'), { speed: .7 }); } else { e.st = 'idle'; e.cd = 1.2 / sp; } }
  } else if (e.st === 'drop') { // bells fall out of the rafters: one where Ode stands, more round about
    faceTo(a, pa.x, pa.z, dt, 3);
    if (e.stT <= 0) { const k = e.phase === 3 ? 4 : 3; for (let i = 0; i < k; i++) { const x = clamp(i ? pa.x + rnd(-4, 4) : pa.x + pa.vx * .5, -HN + 1, HN - 1), z = clamp(i ? pa.z + rnd(-4, 4) : pa.z + pa.vz * .5, -HN + 1, HN - 1);
        addZone('disc', x, z, { r: 1.45, t: 1.15 + i * .12, dmg: e.dmg * 1.4, src: 'a falling bell', col: 0xffa060, fx: Z => { burst(Z.x, .3, Z.z, 26, [.9, .65, .35], 3.5, 2.5, .6); burst(Z.x, .1, Z.z, 10, C_DUST, 3, 1, .5); crackFx(Z.x, Z.z, 1.2); S.toll(.7); addShake(.16); rum(180, .6, .3); } }); }
      e.n++; e.stT = .9; if (e.n >= (e.phase === 3 ? 3 : 2)) { e.st = 'idle'; e.cd = 1.4 / sp; } }
  } else if (e.st === 'peal') { // the four bells, one after another, each sending its ring across the deck
    a.seize = .5; faceTo(a, pa.x, pa.z, dt, 2); for (const B of e.order) B.amp = Math.max(B.amp || 0, .3);
    if (e.stT <= 0) { const B = e.order[e.n]; addGapRing(B.x, B.z, 4.6, 30, e.dmg * 1.15, Math.atan2(pa.x - B.x, pa.z - B.z) + rnd(-.6, .6), .5); B.amp = .8; S.toll(1 + e.n * .1); addShake(.14); burst(B.x, 3, B.z, 18, [.9, .65, .35], 2.5, 2, .6);
      e.n++; e.stT = .75; if (e.n >= e.order.length) { e.st = 'idle'; e.cd = 1.8 / sp; } }
  } else if (e.st === 'beam') { a.seize = .5; a.echoAmt = 1; if (!bfx.beam || e.stT <= 0) { if (bfx.beam) { scene.remove(bfx.beam.m); bfx.beam = null; } e.st = 'idle'; e.cd = 1.2 / sp; } }
  e.moveX = vx; e.moveZ = vz;
}
// Cantor Mereth, keeper of the Honoured Garden: keeps her distance, throws slow lanterns, raises the Honoured,
// shields herself with four lantern stones, and at the last goes under the garden and comes up beneath Ode
function updMereth(e, dt, d, ax, az) {
  const a = e.a, ph = e.hp / e.maxhp; let vx = 0, vz = 0;
  if (e.st === 'intro') return cantIntro(e, dt);
  if (e.inv > 0 && e.st !== 'burrow') e.inv -= dt; if (e.vuln > 0) e.vuln -= dt;
  if (e.shM) { e.shM.position.set(a.x, .05, a.z); e.shM.material.opacity = .45 + .15 * Math.sin(time * 5); e.shM.visible = !e.hidden; }
  const lights = () => (e.turrets || []).filter(t => !t.dying && t.hp > 0);
  for (const t of e.turrets || []) if ((t.dying || t.hp <= 0) && t.teth) { scene.remove(t.teth); t.teth = null; }
  if ((e.phase || 1) === 1 && ph < .66) { // she lights the four stones round the garden; while one burns she is hard to hurt
    e.phase = 2; e.st = 'trans'; e.stT = 2; e.inv = 2; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .5 }); clearShots(); a.echoAmt = 1.3; a.regPhase && a.regPhase(2);
    showBanner('', '"Light the stones. All of them. She is cold."  · Mereth'); S.toll(1.3); addShake(.2); rum(400, .5, .3); hint('lanterns');
    const spots = room.turrets && room.turrets.length ? room.turrets : [[-6, -4], [6, -4], [-6, 4], [6, 4]];
    e.turrets = spots.map(([x, z]) => { const t = mkEnemy('x', x, z); t.maxhp = t.hp = 26 + run.room * 3; t.turret = 1; t.a.fm.forEach(f => { f.base.multiply(new THREE.Color(1.5, 1.1, .45)); f.m.uniforms.uTint.value.copy(f.base); }); t.a.gl.material.color.setHex(0xffc070);
      t.teth = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xffc070, transparent: true, opacity: .7 })); t.teth.frustumCulled = false; scene.add(t.teth); bfx.lines.push(t.teth);
      ents.push(t); burst(x, 1.5, z, 20, [1, .75, .4], 2, 2, .6); return t; });
    e.shielded = true; e.shM = flat(ringGeo, basic(0xffc070, .5, true), a.x, a.z, 1.05); bfx.lines.push(e.shM);
  }
  if (e.shielded && !lights().length) { // every stone out: she staggers, open
    e.shielded = false; if (e.shM) { scene.remove(e.shM); e.shM = null; } e.st = 'fallen'; e.stT = 3; e.vuln = 3; a.slots = []; a.play('stagger', { snap: true, speed: .6 });
    texts.push({ x: a.x, y: 2.8, z: a.z, t: 1.6, s: 'OPEN', c: '#3fd6c8', big: true }); showBanner('', 'Her stones are out. Strike now.'); hitstop = .1; addShake(.22); S.slam();
  }
  if (e.phase === 2 && ph < .33) { // she goes down into the garden herself
    e.phase = 3; e.st = 'trans'; e.stT = 2; e.inv = 2; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .45 }); clearShots(); a.echoAmt = 1.5; a.regPhase && a.regPhase(3);
    for (const t of lights()) hurtEnemy(t, 999, 0, 0); e.shielded = false; if (e.shM) { scene.remove(e.shM); e.shM = null; }
    showBanner('', '"Then I will come up and fetch you myself."  · Mereth'); A.tone(50, 2.2, 'sawtooth', .07, -8); addShake(.25); rum(500, .7, .3); summonHonoured(2, true);
  }
  if (e.st === 'trans') { faceTo(a, pa.x, pa.z, dt, 1.5); a.seize = .6; if (e.stT <= 0) { e.st = 'idle'; e.cd = .6; } e.moveX = e.moveZ = 0; return; }
  if (e.st === 'fallen') { a.seize = .8; if (e.stT <= 0) { e.st = 'idle'; e.cd = .8; a.play(sig(e, 'cast'), { speed: 1 }); } e.moveX = e.moveZ = 0; return; }
  a.echoAmt = Math.max(0, (a.echoAmt || 0) - dt * .6);
  const sp = e.phase === 3 ? 1.3 : e.phase === 2 ? 1.12 : 1;
  if (e.st === 'idle') {
    a.sink = 0;
    if (d > 6) { vx = ax * 2; vz = az * 2; } else if (d < 3.6) { vx = -ax * 2.1; vz = -az * 2.1; } else { faceTo(a, pa.x, pa.z, dt, 3); vx = az * e.strafe * 1.2; vz = -ax * e.strafe * 1.2; }
    if (e.cd <= 0) {
      const pats = e.phase === 3 ? ['burrow', 'fan', 'orbs', 'burrow', 'fan', 'raise'] : e.phase === 2 ? ['fan', 'orbs', 'fan', 'raise', 'orbs'] : ['fan', 'orbs', 'raise', 'fan', 'orbs'];
      e.st = pats[e.pat++ % pats.length]; e.n = 0; if (e.st === 'raise' && ents.filter(o => !o.dying && !o.cant && o.t !== 'x').length > 4) e.st = 'fan';
      if (e.st === 'fan') { e.stT = .6 / sp; a.play(sig(e, 'point'), { speed: .6 / e.stT }); S.windup('b', e.stT); }
      else if (e.st === 'orbs') { e.stT = .75; a.play(sig(e, 'cast'), { speed: .9 }); S.windup('k', .75); }
      else if (e.st === 'raise') { e.stT = .9; a.play(sig(e, 'cast'), { speed: .8 }); summonHonoured(e.phase > 1 ? 3 : 2, e.phase > 1); }
      else if (e.st === 'burrow') { e.stT = .6; e.inv = 999; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: 1.2 }); burst(a.x, .1, a.z, 30, C_DUST, 3, 1.2, .6); S.slam(); e.cx = pa.x; e.cz = pa.z; hint('burrow'); }
      else e.stT = 0;
    }
  } else if (e.st === 'fan') { faceTo(a, pa.x, pa.z, dt, 5);
    if (e.stT <= 0) { const k = e.phase > 1 ? 7 : 5, base = Math.atan2(pa.x - a.x, pa.z - a.z); for (let i = 0; i < k; i++) fireShot(a.x, a.z, base + (i - (k - 1) / 2) * .2, 5, e.dmg * .75, 'Cantor Mereth'); S.shot(); a.play(sig(e, 'point'), { speed: 1.6 }); e.n++; e.stT = .42; if (e.n >= 3) { e.st = 'idle'; e.cd = 1.3 / sp; } } }
  else if (e.st === 'orbs') { faceTo(a, pa.x, pa.z, dt, 3); if (e.stT <= 0) { const k = e.phase === 3 ? 4 : 3, base = Math.atan2(pa.x - a.x, pa.z - a.z) + Math.PI; for (let i = 0; i < k; i++) addOrb(a.x, a.z, base + (i - (k - 1) / 2) * .9, e.dmg); S.ring(); e.st = 'idle'; e.cd = 1.6 / sp; } }
  else if (e.st === 'raise') { a.seize = .5; if (e.stT <= 0) { e.st = 'idle'; e.cd = 1.2 / sp; } }
  else if (e.st === 'burrow') { // down, and a mark on the ground hunts Ode; when it stops, she comes up through it. Three times, then she stays up
    if (!e.hidden) { a.sink = Math.min(2.4, (a.sink || 0) + dt * 4.5); if (e.stT <= 0) { e.hidden = true; a.group.visible = false; e.stT = 1.25; e.mark = lampPool(scene, e.cx, e.cz, 1.5); bfx.lines.push(e.mark); burrowLamp(e); } }
    else { const lock = e.stT < .42; burrowLampUpd(e, dt, lock);
      if (!lock) { const k = Math.hypot(pa.x - e.cx, pa.z - e.cz), st = Math.min(k, 5.2 * dt); if (k > .01) { e.cx += (pa.x - e.cx) / k * st; e.cz += (pa.z - e.cz) / k * st; } }
      if (e.mark) { e.mark.position.set(e.cx, .05, e.cz); e.mark.material.opacity = lock ? .3 + .3 * Math.sin(time * 40) ** 2 : .22; } if (Math.random() < dt * 25) burst(e.cx + rnd(-.8, .8), .05, e.cz + rnd(-.8, .8), 1, C_DUST, 1, 1, .4);
      if (e.stT <= 0) { if (e.mark) { scene.remove(e.mark); e.mark = null; } e.n++;
        if (Math.hypot(pa.x - e.cx, pa.z - e.cz) < 1.6 && pa.dashT <= 0) hurtPlayer(e.dmg * 1.5, 'Cantor Mereth'); burst(e.cx, .3, e.cz, 34, C_DUST, 4, 3, .6); burst(e.cx, .5, e.cz, 14, [1, .75, .4], 3, 2, .5); crackFx(e.cx, e.cz, 1.4); S.slam(); addShake(.2); rum(220, .7, .3);
        if (e.n >= 3) { burrowLampOff(e); a.x = e.cx; a.z = e.cz; collide(a, e.r, false); a.sink = 0; a.group.visible = true; e.hidden = false; e.inv = 0; e.vuln = 2; e.st = 'fallen'; e.stT = 1.6; a.slots = []; a.play('stagger', { snap: true, speed: .7 }); addRing(a.x, a.z, .3, 5, 8, e.dmg); S.ring(); }
        else { e.stT = 1.05; e.mark = lampPool(scene, e.cx, e.cz, 1.5); bfx.lines.push(e.mark); } } }
  }
  e.moveX = vx; e.moveZ = vz;
}
// Cantor Corra, the fifth: she pours, she lobs, and she glazes throats. Two thirds down she lights her kilns; one third
// down she glazes herself, coat after coat, and the coats have to be cracked off before anything gets through
function muted() { S.ui('no'); if (!pl.muteT || time - pl.muteT > .8) { pl.muteT = time; texts.push({ x: pa.x, y: 2.6, z: pa.z, t: .9, s: 'no sound · your throat is glazed', c: '#e6e0c8', big: false }); } }
function crackCoat(e, d) {
  e.coatHits = (e.coatHits || 0) + 1; const a = e.a; shards(a.x, 1.2, a.z, 6, 2.5); S.crack(); burst(a.x, 1.2, a.z, 10, [.95, .92, .86], 2, 1.5, .4);
  if (e.coatHits >= 3) { e.coatHits = 0; e.coats--; S.shatter(); shards(a.x, 1.2, a.z, 22, 3.5); addShake(.12); hitstop = Math.max(hitstop, .06);
    texts.push({ x: a.x, y: 3, z: a.z, t: 1.2, s: e.coats ? `a coat cracks off · ${e.coats} left` : 'THE GLAZE IS OFF', c: '#e6e0c8', big: !e.coats });
    if (!e.coats) { e.vuln = 3.5; e.st = 'fallen'; e.stT = 2.4; a.slots = []; a.play('stagger', { snap: true, speed: .6 }); e.recoat = 10; showBanner('', 'The porcelain cracks off her. Strike now.'); S.slam(); } }
  return d * (e.coats > 0 ? .12 : 1);
}
function corraShell(e) { if (!e.shell) { e.shell = new THREE.Mesh(new THREE.CylinderGeometry(.75, .9, 2.4, 18, 1, true), basic(0xf2ede0, .2, true)); e.shell.material.side = THREE.DoubleSide; scene.add(e.shell); bfx.lines.push(e.shell); } }
function pourLine(e, an, n, dmg) {
  for (let i = 0; i < n; i++) { const r = 1.4 + i * 1.35, x = e.a.x + Math.sin(an) * r, z = e.a.z + Math.cos(an) * r; if (Math.abs(x) > HN - .6 || Math.abs(z) > HN - .6) break;
    addZone('disc', x, z, { r: .95, t: .65 + i * .13, dmg, src: 'Cantor Corra', col: 0xfff0d8, fx: Z => { burst(Z.x, .2, Z.z, 16, [.95, .92, .86], 2, 1.4, .5); S.crack(); if (Math.hypot(pa.x - Z.x, pa.z - Z.z) < Z.r + .2 && pa.dashT <= 0) pl.glz = Math.max(pl.glz, 1.3); for (const o of ents) if (!o.dying && !o.cant && o.t !== 'x' && Math.hypot(o.a.x - Z.x, o.a.z - Z.z) < Z.r) o.stun = Math.max(o.stun, 1); } }); }
}
// one of Corra's kilns: a clay beehive with a fire in its mouth. It stands in for the anchor's crystal, and the crystal becomes its flame
let kilnM = null;
function kilnBody(t) {
  if (!kilnM) kilnM = { clay: surfMat(envU(), [.58, .34, .22]), iron: surfMat(envU(), [.2, .2, .22]) };
  const A0 = t.a, g = A0.group; A0.group.children.forEach(c => { if (c !== A0.cr && c !== A0.gl) c.visible = false; });
  const dome = new THREE.Mesh(attrs(new THREE.SphereGeometry(.75, 16, 10, 0, 6.283, 0, 1.57), 9), kilnM.clay); dome.scale.y = 1.25; g.add(dome);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(.28, 14, 0, Math.PI), basic(0xff7a2a, .95, true)); mouth.position.set(0, .02, .74); g.add(mouth);
  const stack = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.14, .18, .5, 10), 9), kilnM.iron); stack.position.y = 1.05; g.add(stack);
  A0.cr.material = basic(0xff9a3a, .9, true); A0.cr.scale.set(.5, 1, .5); A0.gl.material.color.setHex(0xff7a2a);
  A0.update = function (dt) { this.t += dt; this.cr.position.y = 1.6 + Math.sin(this.t * 9) * .05; this.cr.scale.set(.45 + .08 * Math.sin(this.t * 13), .9 + .2 * Math.sin(this.t * 7), .45); this.gl.position.y = 1.5; this.gl.material.opacity = .12 + .08 * Math.sin(this.t * 6); mouth.material.opacity = .7 + .25 * Math.sin(this.t * 11); this.group.position.set(this.x, 0, this.z); if (this.shadowMesh) this.shadowMesh.position.set(this.x, .02, this.z); };
}
function updCorra(e, dt, d, ax, az) {
  const a = e.a, ph = e.hp / e.maxhp; let vx = 0, vz = 0;
  if (e.st === 'intro') return cantIntro(e, dt);
  if (e.inv > 0) e.inv -= dt; if (e.vuln > 0) e.vuln -= dt;
  if (e.shM) { e.shM.position.set(a.x, .05, a.z); e.shM.material.opacity = .45 + .15 * Math.sin(time * 5); }
  if (e.shell) { e.shell.position.set(a.x, 1.2, a.z); e.shell.material.opacity = e.coats > 0 ? .1 + e.coats * .07 + (e.coatHits || 0) * .04 * Math.sin(time * 30) : 0; e.shell.scale.setScalar(1 + (3 - (e.coats || 0)) * .04); }
  const kilns = () => (e.turrets || []).filter(t => !t.dying && t.hp > 0);
  for (const t of e.turrets || []) if ((t.dying || t.hp <= 0) && t.teth) { scene.remove(t.teth); t.teth = null; }
  if ((e.phase || 1) === 1 && ph < .66) { // she lights her kilns. While one burns she is fired hard, and they spit glaze
    e.phase = 2; e.st = 'trans'; e.stT = 2; e.inv = 2; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .5 }); clearShots(); a.echoAmt = 1.3;
    showBanner('', '"Light the kilns. Every one. Nobody leaves the yard unfired."  · Corra'); S.toll(1.2); addShake(.2); rum(400, .5, .3); hint('kilns');
    const spots = room.turrets && room.turrets.length ? room.turrets : [[-6, -5], [6, -5], [0, 6]];
    e.turrets = spots.map(([x, z]) => { const t = mkEnemy('x', x, z); t.maxhp = t.hp = 30 + run.room * 3; t.turret = 1; t.a.fm.forEach(f => { f.base.multiply(new THREE.Color(1.6, .9, .5)); f.m.uniforms.uTint.value.copy(f.base); });
      t.teth = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xff9a5a, transparent: true, opacity: .7 })); t.teth.frustumCulled = false; scene.add(t.teth);
      kilnBody(t); ents.push(t); burst(x, 1.5, z, 24, [1, .6, .3], 2, 2, .6); return t; });
    e.shielded = true; e.shM = flat(ringGeo, basic(0xff9a5a, .5, true), a.x, a.z, 1.1); bfx.lines.push(e.shM); e.fireT = 3;
  }
  if (e.shielded && !kilns().length) { e.shielded = false; if (e.shM) { scene.remove(e.shM); e.shM = null; } e.st = 'fallen'; e.stT = 3; e.vuln = 3; a.slots = []; a.play('stagger', { snap: true, speed: .6 });
    texts.push({ x: a.x, y: 2.8, z: a.z, t: 1.6, s: 'OPEN', c: '#3fd6c8', big: true }); showBanner('', 'Her kilns are out. Strike now.'); hitstop = .1; addShake(.22); S.slam(); }
  if (e.shielded && e.st !== 'trans') { e.fireT -= dt; if (e.fireT <= 0) { e.fireT = 3.6; for (const [ox, oz] of [[0, 0], [rnd(-2, 2), rnd(-2, 2)]]) addZone('disc', clamp(pa.x + ox, -HN + 1, HN - 1), clamp(pa.z + oz, -HN + 1, HN - 1), { r: 1.1, t: 1.1, dmg: e.dmg * .7, src: 'Cantor Corra', col: 0xff8a3a, fx: Z => { burst(Z.x, .3, Z.z, 20, [1, .6, .3], 3, 2.5, .5); if (Math.hypot(pa.x - Z.x, pa.z - Z.z) < Z.r + .2 && pa.dashT <= 0) pl.glz = Math.max(pl.glz, 1); } }); } }
  if (e.phase === 2 && ph < .33) { // she glazes herself: three coats, and every one has to be cracked off
    e.phase = 3; e.st = 'coat'; e.stT = 1.6; e.inv = 1.6; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .45 }); clearShots(); a.echoAmt = 1.5;
    for (const t of kilns()) hurtEnemy(t, 999, 0, 0); e.shielded = false; if (e.shM) { scene.remove(e.shM); e.shM = null; }
    showBanner('', '"Then one more coat. On me. See? It doesn\'t hurt at all."  · Corra'); A.tone(55, 2.2, 'sawtooth', .06, -8); addShake(.22); rum(500, .6, .3); hint('coats'); }
  if (e.phase === 3 && !(e.coats > 0) && e.st !== 'fallen' && e.st !== 'coat') { e.recoat = (e.recoat ?? 0) - dt; if (e.recoat <= 0) { e.st = 'coat'; e.stT = 1.4; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .5 }); } }
  if (e.st === 'coat') { a.seize = .5; corraShell(e); burst(a.x, rnd(.2, 2.2), a.z, 1, [.95, .92, .86], .8, .6, .5); if (e.stT <= 0) { e.coats = 3; e.coatHits = 0; e.st = 'idle'; e.cd = .5; S.crack(); texts.push({ x: a.x, y: 3, z: a.z, t: 1.2, s: 'three coats', c: '#e6e0c8', big: false }); } e.moveX = e.moveZ = 0; return; }
  if (e.st === 'trans') { faceTo(a, pa.x, pa.z, dt, 1.5); a.seize = .6; if (e.stT <= 0) { e.st = 'idle'; e.cd = .6; } e.moveX = e.moveZ = 0; return; }
  if (e.st === 'fallen') { a.seize = .8; if (e.stT <= 0) { e.st = 'idle'; e.cd = .8; } e.moveX = e.moveZ = 0; return; }
  a.echoAmt = Math.max(0, (a.echoAmt || 0) - dt * .6);
  const sp = e.phase === 3 ? 1.3 : e.phase === 2 ? 1.12 : 1;
  if (e.st === 'idle') {
    if (d > 5.5) { vx = ax * 1.9; vz = az * 1.9; } else if (d < 2.6) { vx = -ax * 1.6; vz = -az * 1.6; } else { faceTo(a, pa.x, pa.z, dt, 3); vx = az * e.strafe * 1.1; vz = -ax * e.strafe * 1.1; }
    if (e.cd <= 0) { const pats = e.phase === 3 ? ['pour', 'throat', 'lob', 'pour', 'ring'] : e.phase === 2 ? ['pour', 'lob', 'throat', 'pour'] : ['pour', 'lob', 'pour', 'throat'];
      e.st = pats[e.pat++ % pats.length]; e.ang = Math.atan2(pa.x - a.x, pa.z - a.z);
      if (e.st === 'pour') { e.stT = .7 / sp; a.slots = []; a.play(sig(e, 'point'), { speed: .7 / e.stT }); S.windup('b', e.stT); e.tm = lungeMark(scene, 6.6, 1.6); lungeMarkSet(e.tm, a.x, a.z, Math.sin(e.ang), Math.cos(e.ang), 0); }
      else if (e.st === 'lob') { e.stT = .7; a.play(sig(e, 'cast'), { speed: .9 }); S.windup('v', .7); }
      else if (e.st === 'throat') { e.stT = 1.1; a.play(sig(e, 'point'), { speed: .6 }); S.windup('k', 1.1); const an = e.ang;
        addZone('cone', a.x, a.z, { r: 6, an, w: .42, t: 1.1, dmg: e.dmg * .5, src: 'Cantor Corra', col: 0xe6e0c8, fx: Z => { const dx = pa.x - Z.x, dz = pa.z - Z.z; burst(Z.x + Math.sin(Z.an) * 2, 1.2, Z.z + Math.cos(Z.an) * 2, 24, [.95, .92, .86], 4, 1.5, .5);
          if (Math.hypot(dx, dz) < Z.r + .2 && Math.abs(wrapA(Math.atan2(dx, dz) - Z.an)) < Z.w + .08 && pa.dashT <= 0) { pl.mute = pl.glzRes ? 1.8 : 3.5; texts.push({ x: pa.x, y: 2.7, z: pa.z, t: 1.4, s: 'throat glazed · no Flare, no Spark', c: '#e6e0c8', big: true }); bark('throat', 1); hint('throat'); } } }); }
      else if (e.st === 'ring') { e.stT = .9; a.play(sig(e, 'cast'), { speed: .8 }); S.windup('k', .9); e.tmR = humMark(scene, a.x, a.z, 2.4); }
    }
  } else if (e.st === 'pour') { if (e.tm) lungeMarkSet(e.tm, a.x, a.z, Math.sin(e.ang), Math.cos(e.ang), 1 - Math.max(0, e.stT) / (.7 / sp)); faceTo(a, a.x + Math.sin(e.ang), a.z + Math.cos(e.ang), dt, 6);
    if (e.stT <= 0) { dropTm(e); pourLine(e, e.ang, e.phase > 1 ? 5 : 4, e.dmg * .85); if (e.phase === 3) { pourLine(e, e.ang + .55, 3, e.dmg * .7); pourLine(e, e.ang - .55, 3, e.dmg * .7); } e.st = 'rec'; e.stT = .6; } }
  else if (e.st === 'lob') { faceTo(a, pa.x, pa.z, dt, 6); if (e.stT <= 0) { const an = Math.atan2(pa.x - a.x, pa.z - a.z), k = e.phase > 1 ? 5 : 3; for (let i = 0; i < k; i++) { fireShot(a.x, a.z, an + (i - (k - 1) / 2) * .2, 4.4, e.dmg * .7, 'Cantor Corra'); shots[shots.length - 1].glaze = 1; } S.shot(); e.st = 'rec'; e.stT = .5; } }
  else if (e.st === 'throat') { a.seize = .3; if (e.stT <= 0) { e.st = 'rec'; e.stT = .5; } }
  else if (e.st === 'ring') { a.seize = .5; if (e.tmR) e.tmR.position.set(a.x, .03, a.z); if (e.stT <= 0) { if (e.tmR) { scene.remove(e.tmR); e.tmR = null; } addRing(a.x, a.z, .3, 5.5, 8, e.dmg * .8, false, 'Cantor Corra'); S.slam(); addShake(.15); e.st = 'rec'; e.stT = .6; } }
  else if (e.st === 'rec') { if (e.stT <= 0) { e.st = 'idle'; e.cd = (e.phase === 3 ? .9 : 1.3) / sp; } }
  e.moveX = vx; e.moveZ = vz;
}
// Cantor Aurel, the third, the Listener: blind. He goes where he last heard Ode, not where Ode is. A strike carries ten
// paces, a dash seven, a Flare the whole hall; footsteps only a couple. While he is striking he hears nothing. A coil of
// Sparkwire buzzing on the floor sounds like a lampbearer to him. Two thirds down he raises four great ears; one third down
// he unwinds the bandage and sings, and the song finds Ode however still.
let earM = null;
function earBody(t) {
  if (!earM) earM = { porc: surfMat(envU(), [.9, .88, .86]), dark: basic(0x10141c, .95) };
  const A0 = t.a, g = A0.group; A0.group.children.forEach(c => { if (c !== A0.gl) c.visible = false; });
  const ear = new THREE.Mesh(attrs(new THREE.TorusGeometry(.5, .16, 10, 24, Math.PI * 1.6), 13), earM.porc); ear.position.y = 1.5; ear.rotation.z = .5; ear.scale.set(1, 1.5, 1); g.add(ear);
  const canal = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), earM.dark); canal.position.y = 1.5; g.add(canal);
  const stem = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.12, .2, .8, 10), 9), earM.porc); stem.position.y = .4; g.add(stem);
  A0.gl.material.color.setHex(0x6ad0e0); t.canal = canal;
  A0.update = function (dt) { this.t += dt; this.gl.position.y = 1.5; this.gl.material.opacity = .1 + (t.lis || 0) * .3 + .05 * Math.sin(this.t * 4); canal.material.color.setRGB(.06 + (t.lis || 0) * .3, .08 + (t.lis || 0) * .7, .11 + (t.lis || 0) * .8); t.lis = Math.max(0, (t.lis || 0) - dt * 1.5);
    this.group.position.set(this.x, 0, this.z); this.group.rotation.y = Math.atan2(pa.x - this.x, pa.z - this.z); if (this.shadowMesh) this.shadowMesh.position.set(this.x, .02, this.z); };
}
function aurelHear(e, x, z, why) {
  const lost = e.heard > 1.5; e.hx = x; e.hz = z; e.heard = 0; e.a.listen = 1;
  const q = flat(ringGeo, basic(0x8ad8f0, .7, true), x, z, .4); bfx.lines.push(q); (e.rip = e.rip || []).push({ m: q, t: .6 });
  if (lost && why !== 'hit') { texts.push({ x, y: 2.4, z, t: .9, s: why === 'coil' ? 'he hears the coil' : 'he hears you', c: '#8ad8f0', big: false }); A.tone(660, .3, 'sine', .04, 0); }
  const ears = (e.turrets || []).filter(t => !t.dying && t.hp > 0); if (ears.length && why !== 'hit') { const t = ears.reduce((a, b) => Math.hypot(b.a.x - x, b.a.z - z) < Math.hypot(a.a.x - x, a.a.z - z) ? b : a);
    if ((t.cd2 = (t.cd2 ?? 0)) <= 0) { t.cd2 = 1.8; t.lis = 1; const an = Math.atan2(x - t.a.x, z - t.a.z); for (let k = -1; k <= 1; k++) fireShot(t.a.x, t.a.z, an + k * .25, 4.4, e.dmg * .55, 'a great ear'); S.shot(); } }
}
function aurelEars(e, dt) {
  const a = e.a; e.heard = (e.heard ?? 9) + dt; a.listen = Math.max(0, (a.listen || 0) - dt * 1.2);
  for (const t of e.turrets || []) t.cd2 = (t.cd2 || 0) - dt;
  for (const r of e.rip || []) { r.t -= dt; r.m.scale.setScalar(1 + (.6 - r.t) * 4); r.m.material.opacity = Math.max(0, r.t) * 1.1; if (r.t <= 0) { scene.remove(r.m); r.gone = 1; } } if (e.rip) e.rip = e.rip.filter(r => !r.gone);
  const deaf = e.st === 'rec' || e.st === 'lance' || e.st === 'pounce' || e.st === 'shout' || e.st === 'trans', ears = (e.turrets || []).some(t => !t.dying && t.hp > 0), k = (e.st === 'listen' ? 1.8 : 1) * (ears ? 1.6 : 1), dO = Math.hypot(pa.x - a.x, pa.z - a.z);
  const sp = dt > 0 ? Math.hypot(pa.x - (e.px ?? pa.x), pa.z - (e.pz ?? pa.z)) / dt : 0; e.px = pa.x; e.pz = pa.z;
  if (!deaf) {
    for (const s of sparks) if (s.st === 'buzz' && !s.on) { s.hz = (s.hz || 0) - dt; if (s.hz <= 0 && Math.hypot(s.x - a.x, s.z - a.z) < 13) { s.hz = .8; aurelHear(e, s.x, s.z, 'coil'); } }
    const dC = (pl.dashC || 0) - (e.d0 ?? pl.dashC ?? 0), fC = (pl.flareC || 0) - (e.f0 ?? pl.flareC ?? 0);
    if (fC > 0) aurelHear(e, pa.x, pa.z, 'flare'); else if (dC > 0 && dO < 7 * k) aurelHear(e, pa.x, pa.z, 'dash'); else if (pl.loud > 0 && dO < 10 * k) aurelHear(e, pa.x, pa.z, 'strike');
    else { e.stepT = (e.stepT || 0) - dt; if (sp > 2 && e.stepT <= 0) { e.stepT = .45; if (dO < 2.4 * k) aurelHear(e, pa.x, pa.z, 'step'); } }
  }
  e.d0 = pl.dashC || 0; e.f0 = pl.flareC || 0;
  if (e.sonar) { const S0 = e.sonar; S0.r += dt * 6.5; S0.m.scale.setScalar(S0.r); S0.m.position.set(S0.x, .05, S0.z); S0.m.material.opacity = Math.max(0, .55 - S0.r / 30);
    if (!S0.hit && Math.abs(Math.hypot(pa.x - S0.x, pa.z - S0.z) - S0.r) < .6 && pa.dashT <= 0) { S0.hit = 1; aurelHear(e, pa.x, pa.z, 'song'); texts.push({ x: pa.x, y: 2.5, z: pa.z, t: 1, s: 'the song finds you', c: '#8ad8f0', big: true }); }
    if (S0.r > 2 * HN + 4) { scene.remove(S0.m); e.sonar = null; } }
  if (!e.hm) { e.hm = flat(ringGeo, basic(0x8ad8f0, .5, true), 0, 0, .9); bfx.lines.push(e.hm); }
  e.hm.position.set(e.hx ?? a.x, .04, e.hz ?? a.z); e.hm.material.opacity = e.hx == null ? 0 : Math.max(0, .55 - e.heard * .15); e.hm.scale.setScalar(.8 + .1 * Math.sin(time * 6));
}
function updAurel(e, dt, d, ax, az) {
  const a = e.a, ph = e.hp / e.maxhp; let vx = 0, vz = 0;
  if (e.st === 'intro') { e.hx = pa.x; e.hz = pa.z; e.heard = 0; e.px = pa.x; e.pz = pa.z; return cantIntro(e, dt); }
  if (e.inv > 0) e.inv -= dt; if (e.vuln > 0) e.vuln -= dt;
  if (e.shM) { e.shM.position.set(a.x, .05, a.z); e.shM.material.opacity = .45 + .15 * Math.sin(time * 5); }
  const ears = () => (e.turrets || []).filter(t => !t.dying && t.hp > 0);
  if ((e.phase || 1) === 1 && ph < .66) { // he raises the great ears: now the whole hall listens for him
    e.phase = 2; e.st = 'trans'; e.stT = 2; e.inv = 2; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .5 }); clearShots(); a.echoAmt = 1.3;
    showBanner('', '"Hush now. Let the hall listen with me. Every one of these ears was somebody, once."  · Aurel'); S.toll(1.2); addShake(.2); rum(400, .5, .3); hint('greatEars');
    const spots = room.turrets && room.turrets.length ? room.turrets : [[-6, -5], [6, -5], [-6, 5], [6, 5]];
    e.turrets = spots.map(([x, z]) => { const t = mkEnemy('x', x, z); t.maxhp = t.hp = 28 + run.room * 3; t.turret = 1; earBody(t); ents.push(t); burst(x, 1.5, z, 24, [.8, .9, 1], 2, 2, .6); return t; });
    e.shielded = true; e.shM = flat(ringGeo, basic(0x8ad8f0, .5, true), a.x, a.z, 1.1); bfx.lines.push(e.shM);
  }
  if (e.shielded && !ears().length) { e.shielded = false; if (e.shM) { scene.remove(e.shM); e.shM = null; } e.st = 'fallen'; e.stT = 3; e.vuln = 3; a.slots = []; a.play('stagger', { snap: true, speed: .6 });
    texts.push({ x: a.x, y: 2.8, z: a.z, t: 1.6, s: 'OPEN', c: '#3fd6c8', big: true }); showBanner('', 'The great ears are broken. He is deaf for a moment. Strike now.'); hitstop = .1; addShake(.22); S.slam(); }
  if (e.phase === 2 && ph < .33) { // the bandage comes off. There is nothing under it. He sings instead
    e.phase = 3; e.st = 'trans'; e.stT = 2; e.inv = 2; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .45 }); clearShots(); a.echoAmt = 1.5; e.songT = 1.5;
    for (const t of ears()) hurtEnemy(t, 999, 0, 0); e.shielded = false; if (e.shM) { scene.remove(e.shM); e.shM = null; } a.blind = 1;
    showBanner('', '"I took my own eyes, so I would only ever hear the hum. Now listen to me sing."  · Aurel'); A.tone(98, 2.4, 'sine', .07, 0); addShake(.22); rum(500, .6, .3); hint('song'); }
  aurelEars(e, dt);
  if (e.phase === 3 && e.st !== 'trans' && !e.sonar) { e.songT -= dt; if (e.songT <= 0) { e.songT = 4.2; const m = flat(ringGeo, basic(0x8ad8f0, .5, true), a.x, a.z, 1); bfx.lines.push(m); e.sonar = { x: a.x, z: a.z, r: .5, m }; S.toll(.5); A.tone(196, 1.2, 'sine', .05, 0); a.listen = 1; } }
  if (e.st === 'trans') { faceTo(a, pa.x, pa.z, dt, 1.5); a.seize = .6; if (e.stT <= 0) { e.st = 'idle'; e.cd = .6; } e.moveX = e.moveZ = 0; return; }
  if (e.st === 'fallen') { a.seize = .8; if (e.stT <= 0) { e.st = 'idle'; e.cd = .8; } e.moveX = e.moveZ = 0; return; }
  a.echoAmt = Math.max(0, (a.echoAmt || 0) - dt * .6);
  const sp = e.phase === 3 ? 1.25 : e.phase === 2 ? 1.1 : 1, hx = e.hx ?? pa.x, hz = e.hz ?? pa.z, dh = Math.hypot(hx - a.x, hz - a.z), hdx = (hx - a.x) / (dh || 1), hdz = (hz - a.z) / (dh || 1);
  if (e.st === 'idle') {
    if (e.heard > 3.2) { e.st = 'listen'; e.stT = 2.2; a.slots = []; texts.push({ x: a.x, y: 3, z: a.z, t: 1, s: 'he listens', c: '#8ad8f0', big: false }); }
    else { if (dh > 2.6) { vx = hdx * 2 * sp; vz = hdz * 2 * sp; } faceTo(a, hx, hz, dt, 3);
      if (e.cd <= 0) { e.ang = Math.atan2(hx - a.x, hz - a.z);
        if (dh > 5.5) { e.st = 'pounce'; e.stT = .9 / sp; e.jx = clamp(hx, -HN + 1, HN - 1); e.jz = clamp(hz, -HN + 1, HN - 1); e.j0 = [a.x, a.z]; a.slots = []; a.play(sig(e, 'cast'), { speed: .8 }); S.windup('b', e.stT); e.tmR = humMark(scene, e.jx, e.jz, 1.8); }
        else if (e.phase > 1 && e.pat++ % 3 === 2) { e.st = 'shout'; e.stT = 1; a.play(sig(e, 'point'), { speed: .6 }); S.windup('k', 1); addZone('cone', a.x, a.z, { r: 6.5, an: e.ang, w: .5, t: 1, dmg: e.dmg * .9, src: 'Cantor Aurel', col: 0x8ad8f0, fx: Z => burst(Z.x + Math.sin(Z.an) * 2.5, 1.2, Z.z + Math.cos(Z.an) * 2.5, 24, [.6, .85, 1], 4, 1.5, .5) }); }
        else { e.st = 'lance'; e.stT = .7 / sp; a.slots = []; a.play(sig(e, 'point'), { speed: .7 / e.stT }); S.windup('b', e.stT); e.tm = lungeMark(scene, 8, 1.2); e.tm.material.color.setHex(0x8ad8f0); lungeMarkSet(e.tm, a.x, a.z, Math.sin(e.ang), Math.cos(e.ang), 0); } } }
  } else if (e.st === 'listen') { a.seize = .4; a.listen = 1; if (e.heard < .1) { e.st = 'idle'; e.cd = .35; } else if (e.stT <= 0) { e.st = 'idle'; e.cd = .5; e.heard = 0; e.hx = a.x + rnd(-4, 4); e.hz = a.z + rnd(-4, 4); } }
  else if (e.st === 'lance') { if (e.tm) lungeMarkSet(e.tm, a.x, a.z, Math.sin(e.ang), Math.cos(e.ang), 1 - Math.max(0, e.stT) / (.7 / sp)); faceTo(a, a.x + Math.sin(e.ang), a.z + Math.cos(e.ang), dt, 6);
    if (e.stT <= 0) { dropTm(e); const dx = Math.sin(e.ang), dz = Math.cos(e.ang); for (let q = .6; q < 8; q += .8) burst(a.x + dx * q, .8, a.z + dz * q, 3, [.6, .85, 1], 1.5, 1.5, .4); S.slam(); addShake(.1);
      const rx = pa.x - a.x, rz = pa.z - a.z, al = rx * dx + rz * dz; if (al > 0 && al < 8.2 && Math.abs(rx * dz - rz * dx) < .75 && pa.dashT <= 0) hurtPlayer(e.dmg, 'Cantor Aurel'); e.st = 'rec'; e.stT = .7; } }
  else if (e.st === 'pounce') { const k = 1 - Math.max(0, e.stT) / (.9 / sp); if (e.tmR) e.tmR.position.set(e.jx, .03, e.jz);
    if (k > .45) { const q = (k - .45) / .55; a.x = e.j0[0] + (e.jx - e.j0[0]) * q; a.z = e.j0[1] + (e.jz - e.j0[1]) * q; a.sink = -Math.sin(q * Math.PI) * 1.6; }
    if (e.stT <= 0) { a.sink = 0; if (e.tmR) { scene.remove(e.tmR); e.tmR = null; } addRing(a.x, a.z, .3, 5, 5.5, e.dmg * .8, false, 'Cantor Aurel'); if (Math.hypot(pa.x - a.x, pa.z - a.z) < 1.8 && pa.dashT <= 0) hurtPlayer(e.dmg, 'Cantor Aurel'); burst(a.x, .3, a.z, 26, [.6, .85, 1], 3, 2, .5); S.slam(); addShake(.18);
      e.st = 'rec'; e.stT = .8; } }
  else if (e.st === 'shout') { a.seize = .3; if (e.stT <= 0) { e.st = 'rec'; e.stT = .6; } }
  else if (e.st === 'rec') { if (e.stT <= 0) { e.st = 'idle'; e.cd = (e.phase === 3 ? .65 : .9) / sp; } }
  e.moveX = vx; e.moveZ = vz;
}
// Cantor Ismay, the seventh, the Teacher: she wrote the Seven Rules and taught them to the city's children in their sleep.
// Every few seconds she lays a rule on Ode. Break it and she cracks (a slip tears off her robe); keep it and she mends.
// One third down the council rises: every seat whose Cantor still sits throws a verdict across the floor.
const IRULE = {
  still: { n: 'KEEP STILL', h: RULES[5].h, how: 'Break it: dash, twice.', t: 6 },
  teeth: { n: 'KEEP YOUR TEETH TOGETHER', h: RULES[0].h, how: 'Break it: make a sound. Flare.', t: 6 },
  light: { n: 'KILL THE LIGHT', h: RULES[3].h, how: 'Break it: strike her three times in the dark.', t: 7.5 },
  line: { n: 'STAND IN LINE', h: RULES[2].h, how: 'Break it: strike one of the line.', t: 7.5 }
};
let ismM = null;
function ismaySeats(e) {
  if (!ismM) ismM = { wood: surfMat(envU(), [.24, .19, .24]), cush: surfMat(envU(), [.36, .26, .44]) };
  const g = save.guards || {}, lit = [1, save.wins ? 0 : 1, g.a ? 0 : 1, g.e ? 0 : 1, g.c ? 0 : 1, g.m ? 0 : 1, 1];
  const pts = room.seatPts || Array.from({ length: 7 }, (_, i) => { const an = Math.PI + (i - 3) * .42; return [Math.sin(an) * 7.2, Math.cos(an) * 7.2 + .6]; });
  e.seats = pts.map(([x, z], i) => { const G0 = new THREE.Group(); G0.position.set(x, 0, z); G0.rotation.y = Math.atan2(-x, -z); scene.add(G0); bfx.lines.push(G0);
    const bx = (w, h, dd, px, py, pz, m) => { const q = new THREE.Mesh(attrs(new THREE.BoxGeometry(w, h, dd), 9), m); q.position.set(px, py, pz); G0.add(q); return q; };
    bx(.95, .12, .7, 0, .5, 0, ismM.cush); bx(.95, 1.9, .12, 0, .95, -.36, ismM.wood); bx(.1, .5, .1, -.42, .25, .28, ismM.wood); bx(.1, .5, .1, .42, .25, .28, ismM.wood); bx(.12, .14, .7, -.5, .78, 0, ismM.wood); bx(.12, .14, .7, .5, .78, 0, ismM.wood);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), basic(lit[i] ? 0xb08aff : 0x3a3448, lit[i] ? .95 : .6, true)); fl.position.set(0, 2.05, -.36); G0.add(fl);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(.38, 10, 8), basic(0xb08aff, lit[i] ? .16 : 0, true)); halo.position.copy(fl.position); G0.add(halo);
    return { x, z, lit: lit[i], fl, halo, i }; });
}
function ismayRule(e) {
  const crowd = ents.filter(o => !o.dying && !o.cant).length >= 3, ks = Object.keys(IRULE).filter(k => k !== e.lastRule && !(k === 'line' && crowd)), k = ks[ri(ks.length)], R0 = IRULE[k], a = e.a;
  e.lastRule = k; const R = e.rule = { k, t: R0.t * (e.phase > 1 ? .85 : 1), T: 0, d0: pl.dashC || 0, f0: pl.flareC || 0, hits: 0, tick: 1, m: [] };
  a.slots = []; a.play(sig(e, 'cast'), { speed: .8 }); S.toll(1); A.tone(330, 1.2, 'sine', .05, 0);
  showBanner(R0.n, `"${R0.h}"  · Ismay.  ${R0.how}`); texts.push({ x: a.x, y: 3.2, z: a.z, t: 1.6, s: 'a rule: ' + R0.n.toLowerCase(), c: '#c8b0ff', big: true });
  if (!e.ruleM) { e.ruleM = flat(ringGeo, basic(0xb08aff, .6, true), pa.x, pa.z, 1.3); bfx.lines.push(e.ruleM); }
  if (k === 'light') startDark(2);
  if (k === 'line') { const dir = pa.x > 0 ? -1 : 1, z0 = clamp(pa.z + rnd(-1.5, 1.5), -HN + 2, HN - 2);
    for (let i = 0; i < 5; i++) { const s = mkEnemy('f', -dir * (HN - 1.2 - i * 1.5), z0); s.march = 1; s.st = 'march'; s.cd = 99; s.mx = dir * .7; s.a.yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2; ents.push(s); R.m.push(s); } }
  hint('rules');
}
function ismayEndRule(e, woke) { const R = e.rule; if (!R) return; if (R.k === 'light') stopDark(); for (const s of R.m) if (!s.dying) { if (woke) { hurtEnemy(s, 999, 0, 0); continue; } s.march = 0; s.st = 'chase'; s.cd = .4 + Math.random() * .6; } e.rule = null; e.ruleCd = e.phase === 3 ? 4.5 : e.phase === 2 ? 5.5 : 6.5; if (e.ruleM) e.ruleM.visible = false; }
function ismayBroken(e) {
  const a = e.a, n = Math.round(e.maxhp * .08); ismayEndRule(e, true); e.broke = (e.broke || 0) + 1; run.rulesBroke = (run.rulesBroke || 0) + 1;
  hurtEnemy(e, n, 0, 0, true, true, true); if (e.dying) return; e.st = 'fallen'; e.stT = 2; e.vuln = 2.6; a.slots = []; a.play('stagger', { snap: true, speed: .6 });
  burst(a.x, 1.5, a.z, 18, [.95, .93, .85], 2.5, 2, .7); shards(a.x, 1.4, a.z, 10, 2.5); S.shatter(); addShake(.18); hitstop = Math.max(hitstop, .08);
  texts.push({ x: a.x, y: 3, z: a.z, t: 1.4, s: 'RULE BROKEN', c: '#3fd6c8', big: true }); showBanner('', `A slip tears off her robe and blows away. ${Math.max(0, 7 - e.broke)} left pinned. Strike now.`); bark('ruleBroke', 1);
}
function ismayKept(e) {
  const a = e.a, h = Math.round(e.maxhp * .06); ismayEndRule(e); e.hp = Math.min(e.maxhp, e.hp + h); burst(a.x, 1.4, a.z, 14, [.75, .6, 1], 1.5, 2, .6); S.ring();
  texts.push({ x: a.x, y: 3, z: a.z, t: 1.4, s: '"Good." · she mends ' + h, c: '#c8b0ff', big: false });
}
function ismayRuleFrame(e, dt) {
  const R = e.rule, a = e.a;
  if (!R) { if (e.st !== 'trans' && e.st !== 'fallen') { e.ruleCd = (e.ruleCd ?? 2.5) - dt; if (e.ruleCd <= 0) ismayRule(e); } return; }
  R.t -= dt; R.T += dt; R.tick -= dt; const R0 = IRULE[R.k];
  if (e.ruleM) { e.ruleM.visible = true; e.ruleM.position.set(pa.x, .05, pa.z); e.ruleM.scale.setScalar(.4 + Math.max(0, R.t) / R0.t * 1.2); e.ruleM.material.opacity = .35 + .3 * Math.sin(time * 8); }
  const broke = R.k === 'still' ? (pl.dashC || 0) - R.d0 >= 2 : R.k === 'teeth' ? (pl.flareC || 0) - R.f0 >= 1 : R.k === 'light' ? R.hits >= 3 : R.m.some(s => s.dying || s.hp < s.maxhp);
  if (broke) return ismayBroken(e);
  if (R.t <= 0) return ismayKept(e);
  if (R.tick <= 0 && e.st !== 'fallen') { // while the rule holds she enforces it
    if (R.k === 'still') { R.tick = e.phase > 1 ? 1.25 : 1.6; addRing(a.x, a.z, .3, 4.6, 8, e.dmg * .6, false, 'Cantor Ismay'); S.slam(); }
    else if (R.k === 'teeth') { R.tick = e.phase > 1 ? 1 : 1.3; const an = Math.atan2(pa.x - a.x, pa.z - a.z); for (let k = -1; k <= 1; k++) fireShot(a.x, a.z, an + k * .22, 4.2, e.dmg * .6, 'Cantor Ismay'); S.shot(); }
    else R.tick = 9; }
}
function ismayBeams(e, dt) {
  if (e.phase === 3 && e.st !== 'trans') { e.beamT = (e.beamT ?? 2) - dt; if (e.beamT <= 0) { const L0 = e.seats.filter(s => s.lit); e.beamT = 4.4; S.tollWarn(.8);
    for (let i = 0; i < Math.min(2, L0.length); i++) { const s = L0[(ri(L0.length) + i) % L0.length], an = Math.atan2(pa.x - s.x, pa.z - s.z) + (i ? rnd(-.4, .4) : 0), L = 2 * HN + 6;
      const m = lungeMark(scene, L, 1.4); m.material.color.setHex(0xb08aff); bfx.lines.push(m); const sm = sealMark(scene, s.x, s.z, .9, 0xa24cff); bfx.lines.push(sm); (e.beams = e.beams || []).push({ x: s.x, z: s.z, dx: Math.sin(an), dz: Math.cos(an), m, sm, t: 1.4, L, s }); } } }
  for (const B of e.beams || []) { B.t -= dt; const k = 1 - Math.max(0, B.t) / 1.4; lungeMarkSet(B.m, B.x, B.z, B.dx, B.dz, k); B.m.material.color.setRGB(.6 + k * .4, .45, 1); B.sm.material.opacity = .4 + k * .5; B.s.halo.scale.setScalar(1 + k);
    if (B.t <= 0 && !B.done) { B.done = 1; addShake(.12); S.toll(.6); for (let q = 0; q < B.L; q += 1.2) burst(B.x + B.dx * q, .4, B.z + B.dz * q, 2, [.75, .55, 1], 1.4, 2.5, .5);
      const rx = pa.x - B.x, rz = pa.z - B.z; if (rx * B.dx + rz * B.dz > 0 && Math.abs(rx * B.dz - rz * B.dx) < .75 && pa.dashT <= 0) hurtPlayer(e.dmg * .9, 'the council'); }
    if (B.t < -.25) { scene.remove(B.m); scene.remove(B.sm); B.s.halo.scale.setScalar(1); B.gone = 1; } }
  if (e.beams) e.beams = e.beams.filter(B => !B.gone);
}
function updIsmay(e, dt, d, ax, az) {
  const a = e.a, ph = e.hp / e.maxhp; let vx = 0, vz = 0;
  if (!e.seats) ismaySeats(e);
  for (const s of e.seats) if (s.lit) s.fl.scale.setScalar(1 + .15 * Math.sin(time * 7 + s.i));
  a.slips = Math.max(0, 7 - (e.broke || 0));
  if (e.st === 'intro') return cantIntro(e, dt);
  if (e.inv > 0) e.inv -= dt; if (e.vuln > 0) e.vuln -= dt;
  if ((e.phase || 1) === 1 && ph < .66) { e.phase = 2; ismayEndRule(e); e.ruleCd = 2.6; e.st = 'trans'; e.stT = 1.8; e.inv = 1.8; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .5 }); clearShots(); a.echoAmt = 1.3;
    showBanner('', '"You have forgotten them already. Then we begin again, from the first. Quicker, this time."  · Ismay'); S.toll(1.2); addShake(.2); rum(400, .5, .3); }
  if (e.phase === 2 && ph < .33) { e.phase = 3; ismayEndRule(e); e.ruleCd = 3; e.st = 'trans'; e.stT = 2; e.inv = 2; e.beamT = 2.2; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .45 }); clearShots(); a.echoAmt = 1.5;
    const n = e.seats.filter(s => s.lit).length; showBanner('THE COUNCIL RISES', n > 2 ? `"All rise." ${n} seats are still lit. Every lit seat gives a verdict.` : `"All rise." Only ${n} ${n === 1 ? 'seat is' : 'seats are'} still lit. You emptied the others.`); A.tone(55, 2.2, 'sawtooth', .06, -8); addShake(.22); rum(500, .6, .3); hint('council'); }
  ismayRuleFrame(e, dt); if (e.dying) return; ismayBeams(e, dt);
  if (e.st === 'trans') { faceTo(a, pa.x, pa.z, dt, 1.5); a.seize = .6; if (e.stT <= 0) { e.st = 'idle'; e.cd = .6; } e.moveX = e.moveZ = 0; return; }
  if (e.st === 'fallen') { a.seize = .8; if (e.stT <= 0) { e.st = 'idle'; e.cd = .8; } e.moveX = e.moveZ = 0; return; }
  a.echoAmt = Math.max(0, (a.echoAmt || 0) - dt * .6);
  const sp = e.phase === 3 ? 1.25 : e.phase === 2 ? 1.12 : 1;
  if (e.st === 'idle') {
    if (d > 6) { vx = ax * 1.8; vz = az * 1.8; } else if (d < 3) { vx = -ax * 1.7; vz = -az * 1.7; } else { faceTo(a, pa.x, pa.z, dt, 3); vx = az * e.strafe; vz = -ax * e.strafe; }
    if (e.cd <= 0) { const pats = e.phase > 1 ? ['rap', 'slips', 'rap', 'hush'] : ['rap', 'slips', 'rap']; e.st = pats[e.pat++ % pats.length]; e.ang = Math.atan2(pa.x - a.x, pa.z - a.z);
      if (e.st === 'rap') { e.stT = .8 / sp; a.slots = []; a.play(sig(e, 'point'), { speed: .7 / e.stT }); S.windup('b', e.stT); e.tm = lungeMark(scene, 7.5, 1.1); e.tm.material.color.setHex(0xd8c8ff); lungeMarkSet(e.tm, a.x, a.z, Math.sin(e.ang), Math.cos(e.ang), 0); }
      else if (e.st === 'slips') { e.stT = .6; a.play(sig(e, 'cast'), { speed: .9 }); S.windup('v', .6); }
      else if (e.st === 'hush') { e.stT = .9; a.play(sig(e, 'cast'), { speed: .8 }); S.windup('k', .9); e.tmR = humMark(scene, a.x, a.z, 2.4); } }
  } else if (e.st === 'rap') { if (e.tm) lungeMarkSet(e.tm, a.x, a.z, Math.sin(e.ang), Math.cos(e.ang), 1 - Math.max(0, e.stT) / (.8 / sp)); faceTo(a, a.x + Math.sin(e.ang), a.z + Math.cos(e.ang), dt, 6);
    if (e.stT <= 0) { dropTm(e); const dx = Math.sin(e.ang), dz = Math.cos(e.ang); for (let q = .6; q < 7.5; q += .9) burst(a.x + dx * q, .3, a.z + dz * q, 3, [.9, .85, 1], 1.5, 1.5, .4); S.slam(); addShake(.1);
      const rx = pa.x - a.x, rz = pa.z - a.z, al = rx * dx + rz * dz; if (al > 0 && al < 7.8 && Math.abs(rx * dz - rz * dx) < .7 && pa.dashT <= 0) hurtPlayer(e.dmg, 'Cantor Ismay'); e.st = 'rec'; e.stT = .55; } }
  else if (e.st === 'slips') { faceTo(a, pa.x, pa.z, dt, 6); if (e.stT <= 0) { const an = Math.atan2(pa.x - a.x, pa.z - a.z), k = e.phase > 1 ? 7 : 5; for (let i = 0; i < k; i++) fireShot(a.x, a.z, an + (i - (k - 1) / 2) * .17, 4, e.dmg * .6, 'Cantor Ismay'); S.shot(); e.st = 'rec'; e.stT = .5; } }
  else if (e.st === 'hush') { a.seize = .5; if (e.tmR) e.tmR.position.set(a.x, .03, a.z); if (e.stT <= 0) { if (e.tmR) { scene.remove(e.tmR); e.tmR = null; } addRing(a.x, a.z, .3, 5.5, 8, e.dmg * .8, false, 'Cantor Ismay'); S.slam(); addShake(.15); e.st = 'rec'; e.stT = .6; } }
  else if (e.st === 'rec') { if (e.stT <= 0) { e.st = 'idle'; e.cd = (e.phase === 3 ? 1 : 1.4) / sp; } }
  e.moveX = vx; e.moveZ = vz;
}
function updBoss(e, dt, d, ax, az) {
  if (e.t === 'h') return updHollis(e, dt, d, ax, az); if (e.t === 'e') return updVell(e, dt, d, ax, az); if (e.t === 'm') return updMereth(e, dt, d, ax, az); if (e.t === 'c') return updCorra(e, dt, d, ax, az); if (e.t === 'i') return updIsmay(e, dt, d, ax, az); if (e.t === 'a') return updAurel(e, dt, d, ax, az);
  const a = e.a, ph = e.hp / e.maxhp; let vx = 0, vz = 0;
  if (e.st === 'intro') { faceTo(a, pa.x, pa.z, dt, 2); if (e.stT <= 0) { e.st = 'idle'; e.cd = 1; e.phase = 1; document.body.classList.remove('cine'); $('boss').classList.remove('hidden'); a.play(sig(e, 'cast'), { speed: 1.2 }); } return; }
  if (e.inv > 0) e.inv -= dt;
  const ph1 = () => { shots.forEach(s => { scene.remove(s.m); scene.remove(s.h); }); shots = []; rings.forEach(r => scene.remove(r.m)); rings = []; };
  // two thirds down: he puts the lamps out. Only a few pools of light are left, and they drift
  if ((e.phase || 1) === 1 && ph < .66) {
    e.phase = 2; e.st = 'trans'; e.stT = 2.2; e.inv = 2.2; a.slots = []; a.play(sig(e, 'cast'), { snap: true, speed: .45 }); ph1(); a.echoAmt = 1.4;
    showBanner('', '"Lamps out, little light. Let\'s see what you are in the dark."  · Orsolo'); S.toll(1.4); A.tone(48, 2.4, 'sawtooth', .07, -8); addShake(.2); rum(400, .5, .3);
    setTimeout(() => { if (boss === e && state === 'play') { startDark(3); summonHonoured(3, false); } }, 1100);
  }
  // one third down: Hollis stops letting him fight his own fight, lifts him by the wrists and the neck, and walks him
  if (e.phase === 2 && ph < .33) {
    e.phase = 3; e.inv = 2.2; ph1(); stopDark(); e.st = 'strung'; e.stT = 2.2; e.stun = 0; a.slots = []; a.play('strung', { snap: true }); a.echoAmt = 1.4; makeStrings(e);
    showBanner('', '"He was tired. I am not."  · Hollis'); A.tone(55, 2, 'sawtooth', .08, -10); addShake(.25); punch(a.x, a.z, 2.2, .8); jUnlock('hollis_strings'); setTimeout(() => { if (boss === e) summonHonoured(4, true); }, 1500);
  }
  if (e.st === 'trans') { faceTo(a, pa.x, pa.z, dt, 1.5); a.seize = .6; if (e.stT <= 0) { e.st = 'idle'; e.cd = .6; } e.moveX = e.moveZ = 0; return; }
  if (e.st === 'strung') { a.control = Math.min(1, (a.control || 0) + dt); faceTo(a, pa.x, pa.z, dt, 1); if (e.stT <= 0) { e.st = 'idle'; e.cd = .5; } e.moveX = e.moveZ = 0; return; }
  if (e.phase === 3) a.control = Math.max(a.control || 0, .9); // jerked about: turns snap, steps land on the count
  a.echoAmt = Math.max(0, (a.echoAmt || 0) - dt * .6);
  const sp = e.phase === 3 ? 1.35 : e.phase === 2 ? 1.15 : 1, bells = (room && room.bossBells) || [];
  if (e.st === 'idle') {
    if (d > 3.2) { vx = ax * 2; vz = az * 2; } else if (d < 2) { vx = -ax * 1.6; vz = -az * 1.6; } else faceTo(a, pa.x, pa.z, dt, 3);
    if (e.cd <= 0) {
      const pats = e.phase === 3 ? ['reel', 'sweep', 'volley', 'toll', 'tele', 'sweep', 'ring'] : e.phase === 2 ? ['volley', 'toll', 'ring', 'tele', 'volley', 'toll'] : ['ring', 'toll', 'volley', 'tele', 'toll', 'ring', 'volley'];
      e.st = pats[e.pat++ % pats.length]; e.n = 0; if (e.st === 'toll' && !bells.length) e.st = 'ring';
      if (e.st === 'ring') { e.stT = .8 / sp; a.play(sig(e, 'cast'), { speed: .7 / e.stT }); S.windup('k', e.stT); }
      else if (e.st === 'reel') { e.stT = .55; a.play(sig(e, 'point'), { speed: .5 }); S.windup('b', .55); }
      else if (e.st === 'tele') e.stT = .5;
      else if (e.st === 'toll') { e.bell = bells[ri(bells.length)]; e.stT = 1 / Math.min(1.2, sp); a.play(sig(e, 'point'), { speed: .55 / e.stT }); S.windup('b', e.stT); }
      else if (e.st === 'sweep') { e.stT = .6; a.play(sig(e, 'cast'), { speed: 1.1 }); S.windup('k', .6); }
      else e.stT = 0;
    }
  } else if (e.st === 'ring') {
    a.seize = Math.min(.5, a.seize + dt * 2); faceTo(a, pa.x, pa.z, dt, 4);
    if (e.stT <= 0) { addRing(a.x, a.z, .3, e.phase > 1 ? 6 : 4.8, 10, e.dmg * 1.3); if (e.phase > 1) addRing(a.x, a.z, -1.6, 6, 10, e.dmg * 1.3); addShake(.14); S.ring(); rum(140, .5, .2); a.burst = 1.2; e.st = 'idle'; e.cd = 1.5 / sp; }
  } else if (e.st === 'toll') {
    // he points at a bell and it rings on its own: a ring of hush rolls out from it with one gap in it
    const B = e.bell; faceTo(a, B.x, B.z, dt, 5); B.amp = Math.min(.55, (B.amp || 0) + dt * .5);
    if (e.stT <= 0) {
      const gapA = Math.atan2(pa.x - B.x, pa.z - B.z) + rnd(-.9, .9); addGapRing(B.x, B.z, 5.4 * Math.min(1.2, sp), 26, e.dmg * 1.25, gapA, .42); B.amp = .7; S.toll(1.3); addShake(.16); rum(260, .6, .3); burst(B.x, 3, B.z, 20, [.75, .5, 1], 2.5, 2, .6);
      if (e.phase > 1 && bells.length > 1 && !e.n) { e.n = 1; e.bell = bells.find(b => b !== B); e.stT = .9; a.play(sig(e, 'point'), { speed: .7 }); } else { e.st = 'idle'; e.cd = 1.3 / sp; }
    }
  } else if (e.st === 'sweep') {
    faceTo(a, pa.x, pa.z, dt, 3); a.seize = Math.min(.5, a.seize + dt * 2);
    if (e.stT <= 0) { const g1 = rnd(-HN + 3, HN - 3); addSweep(0, g1); addSweep(1.7, clamp(-g1 * .8 + rnd(-2, 2), -HN + 2.5, HN - 2.5)); S.toll(1); e.st = 'idle'; e.cd = 2.4 / sp; }
  } else if (e.st === 'volley') {
    a.seize = Math.max(0, a.seize - dt * 2); faceTo(a, pa.x, pa.z, dt, 4);
    if (e.stT <= 0) {
      const k = e.phase > 1 ? 14 : 10, off = e.n * .18; for (let i = 0; i < k; i++) fireShot(a.x, a.z, i / k * 6.283 + off, 4, e.dmg * .8, 'Cantor Orsolo');
      a.play(sig(e, 'point'), { speed: 1.6 }); S.shot(); e.n++; e.stT = .4; if (e.n >= (e.phase > 1 ? 4 : 3)) { e.st = 'idle'; e.cd = 1.4 / sp; }
    }
  } else if (e.st === 'reel') {
    // Hollis reels Ode in on a string of their own, and Orsolo's hum is waiting at the end of it
    faceTo(a, pa.x, pa.z, dt, 6); a.seize = Math.min(.6, a.seize + dt * 2);
    if (e.stT <= 0) {
      pl.pull = { t: .9, sp: 6.5, dx: -ax, dz: -az }; texts.push({ x: pa.x, y: 2.9, z: pa.z, t: 1.6, s: '"Come here, little light."', c: '#c9a8ff', big: false }); rum(300, .6, .3); addShake(.1); hint('pull');
      e.st = 'ring'; e.stT = .85; a.play(sig(e, 'cast'), { speed: .7 / .85 }); S.windup('k', .85);
    }
  } else if (e.st === 'tele') {
    // Orsolo steps out of his body; for a moment only his echo stands there
    a.echoAmt = 1.6; e.hidden = true; a.group.visible = false;
    if (e.stT <= 0) {
      const an = Math.random() * 6.28; a.x = clamp(pa.x + Math.sin(an) * 2.7, -HN + 1, HN - 1); a.z = clamp(pa.z + Math.cos(an) * 2.7, -HN + 1, HN - 1);
      collide(a, e.r, false); a.group.visible = true; e.hidden = false; burst(a.x, 1, a.z, 30, C_INK, 3, 3, .7);
      e.st = 'ring'; e.stT = .65 / sp; a.play(sig(e, 'cast'), { speed: .7 / e.stT }); A.tone(900, .2, 'sine', .05, -700); S.windup('k', e.stT); a.yaw = Math.atan2(pa.x - a.x, pa.z - a.z);
    }
  }
  e.moveX = vx; e.moveZ = vz; // applied by updEnemy, with knockback
}

/* ---------- draw ---------- */
function updCamera(dt) {
  let tx, ty, tz, zt;
  const tall = W < H;
  if (state === 'hub') { // follow Ode around camp; lean in to whoever is talking
    const t = talk && talk.actor; tx = t ? (pa.x + t.x) / 2 : pa.x; tz = t ? (pa.z + t.z) / 2 : pa.z; ty = t ? 1.1 : .9; zt = t ? 2.15 : 2.9;
  } else if (atCamp()) { const o = tall ? 2.1 : .4, sh = state === 'title' && !tall ? 1.5 : 0; tx = CAMP.x + o - sh; ty = 1; tz = CAMP.z + o + sh; zt = tall ? 2.2 : 2.3; }
  else if (arrive && state === 'play') { const u0 = Math.min(1, arrive.t / (arrive.T * .85)), u = u0 * u0 * (3 - 2 * u0); tx = pa.x * u; tz = -3 + (pa.z + 3) * u; ty = .9; zt = 7.4 - 2.4 * u; }
  else if (talk && state === 'play') { const t = talk.actor && talk.actor !== pa ? talk.actor : null; tx = t ? (pa.x + t.x) / 2 : pa.x; tz = t ? (pa.z + t.z) / 2 : pa.z; ty = 1.1; zt = t ? 2.9 : 2.4; }
  else { const k = Math.min(1, camPunch.t / .25); tx = pa.x + (camPunch.x - pa.x) * camPunch.w * k; ty = .9; tz = pa.z + (camPunch.z - pa.z) * camPunch.w * k; zt = 5.0 - 1.1 * k; camPunch.t = Math.max(0, camPunch.t - dt); }
  if (window.__camAt) [tx, ty, tz] = window.__camAt; // test hook: look at a given spot
  camT.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * (camT.distanceTo(new THREE.Vector3(tx, ty, tz)) > 20 ? 99 : 6)));
  if (window.__zoomOv) zt = window.__zoomOv; zoom += (zt - zoom) * Math.min(1, dt * 4);
  const asp = W / H, zh = asp < 1 ? Math.max(zoom, (atCamp() ? 1.9 : 3.7) / asp) : zoom; // portrait phones see about 7.5 m across
  cam.left = -zh * asp; cam.right = zh * asp; cam.top = zh; cam.bottom = -zh; cam.updateProjectionMatrix();
  const sx = shake ? rnd(-shake, shake) : 0, sy = shake ? rnd(-shake, shake) : 0; shake *= Math.pow(.003, dt); if (shake < .005) shake = 0;
  camP.copy(camT).addScaledVector(ISO, 40); cam.position.set(camP.x + sx, camP.y + sy, camP.z - sx); cam.lookAt(camT.x + sx, camT.y + sy, camT.z - sx);
  G.uView.value.copy(ISO);
}
// the grade: each place has its own shadows, its own highlights, its own dark around the edges
const GRADE = {
  camp: { sh: [.42, .38, .52], hi: [1.08, .99, .88], ab: [0.05, 0.045, 0.08], bloom: 1 },
  1: { sh: [.46, .48, .53], hi: [1.07, 1.01, .92], ab: [0.1, 0.106, 0.118], bloom: 0.86, env: [.74, .8] },   // the market: cool dusk stone, warm lamp pools
  2: { sh: [.44, .47, .56], hi: [1, 1.01, 1.04], ab: [0.084, 0.096, 0.132], bloom: 0.78, env: [.7, .76] },     // the Stair: cold blue, hush
  3: { sh: [.54, .46, .4], hi: [1.08, .99, .88], ab: [0.132, 0.096, 0.072], bloom: 0.83, env: [.78, .82] },     // the Bellyard: rust and brass
  4: { sh: [.48, .42, .58], hi: [1.02, .98, 1.05], ab: [0.096, 0.072, 0.144], bloom: 0.88, env: [.68, .74] },      // the Halls: violet
  5: { sh: [.46, .4, .58], hi: [1.03, .97, 1.06], ab: [0.108, 0.072, 0.168], bloom: 0.98, env: [.74, .8] },    // the gate
  6: { sh: [.56, .42, .36], hi: [1.1, .98, .86], ab: [0.144, 0.096, 0.072], bloom: 0.93, env: [.8, .84] },     // the Glazeworks: kiln orange
  7: { sh: [.42, .48, .46], hi: [1, 1.02, 1.02], ab: [0.084, 0.108, 0.108], bloom: 0.83, env: [.7, .76] },      // the Honoured Garden: grey-green, candle and violet
  8: { sh: [.46, .4, .6], hi: [1.04, .98, 1.08], ab: [0.108, 0.072, 0.168], bloom: 0.93, env: [.72, .78] },      // the Seven Seats
  9: { sh: [.5, .42, .64], hi: [1.06, 1, 1.1], ab: [0.12, 0.08, 0.18], bloom: 1.08, env: [.78, .82] }             // the Spire
};
let abT = 0;
// the room's lamps, braziers and paint: the nearest few light the shader (four on the low setting), each flickering on its own
// the camp's own lamps: warm bulbs on the strands and at Pell's bench, the Static's teal at the radio, Sable's stall and the gate, violet where Kesh and Vesper are
const CAMP_L = [[1.3, 2.2, -3.9, 6.5, 1, .68, .34, .55, 1], [-4.1, 2.2, -2.1, 6.5, 1, .68, .34, .5, 1], [-1.6, 2.3, 2.6, 6.5, 1, .68, .34, .5, 1], [3.3, 1.6, .9, 5, 1, .75, .4, .7, 1],
  [-4.7, 1.2, 2.3, 5, .2, .95, .85, .65, 0], [8.3, 1.9, -2.2, 6, .2, .95, .85, .6, 0], [0, 2.8, -6.1, 8, .25, 1, .9, .85, 0], [-8.6, 1.3, -2.6, 6, .62, .36, 1, .6, 0], [7.6, 3, 7.4, 7, .55, .45, 1, .5, 0]]
  .map(([x, y, z, r, cr, cg, cb, k, fl], i) => ({ x: CAMP.x + x, y, z: CAMP.z + z, r, c: { r: cr * k, g: cg * k, b: cb * k }, fl, ph: i * 1.7 }));
function roomLights() {
  const n = O.q >= 2 ? 8 : O.q === 1 ? 6 : 4, L = atCamp() ? CAMP_L : (room && room.lights) || [], px = pa ? pa.x : 0, pz = pa ? pa.z : 0;
  const S0 = L.length > n ? L.slice().sort((a, b) => ((a.x - px) ** 2 + (a.z - pz) ** 2) - ((b.x - px) ** 2 + (b.z - pz) ** 2)) : L;
  for (let i = 0; i < 8; i++) { const l = i < n ? S0[i] : null, P = G.uLP.value[i], C = G.uLC.value[i]; if (!l) { P.w = 0; continue; }
    const f = l.fl ? 1 + .09 * Math.sin(time * 11 + l.ph) + .05 * Math.sin(time * 27 + l.ph * 2.3) : 1 + .04 * Math.sin(time * 1.3 + l.ph); P.set(l.x, l.y, l.z, l.r); C.set(l.c.r * f, l.c.g * f, l.c.b * f); }
  if (room && room.sway && !atCamp()) for (const w of room.sway) w.o.rotation.x = w.b + w.a * Math.sin(time * 1.4 + w.ph) + w.a * .4 * Math.sin(time * 3.1 + w.ph * 2);
}
function gradeFrame(dt) {
  const g = countT > 0 && run && !atCamp() ? COUNT_GRADE : atCamp() || !run ? GRADE.camp : GRADE[dk()] || GRADE[1], U = post.U, k = Math.min(1, dt * (countT > 0 ? 7 : 2));
  U.uShadow.value.lerp(new THREE.Color(...g.sh), k); U.uHigh.value.lerp(new THREE.Color(...g.hi), k); abyss.lerp(new THREE.Color(...g.ab), k);
  U.uBloom.value += (g.bloom * (.75 + .25 * O.fx) - U.uBloom.value) * k; FX.k = O.fx; U.uVig.value = .5 + (pl && state === 'play' ? (1 - pl.hp / pl.maxhp) * .3 : 0);
  // colour fringing when something big lands or Ode is hurt
  { const inRoom = !atCamp() && !!run && !!room, ea = inRoom ? g.env || [.84, .88] : [1, 1];
    G.uOrn.value = inRoom ? 1 : 0; G.uFogK.value = inRoom ? 1 : 0; G.uFog.value.setRGB(abyss.r ** 2.2, abyss.g ** 2.2, abyss.b ** 2.2).multiplyScalar(2.2); /* before the gamma: the dark around the room, a shade lighter */ G.uEnvAmb.value += (ea[0] - G.uEnvAmb.value) * k; G.uEnvSun.value += (ea[1] - G.uEnvSun.value) * k; roomLights(); }
  abT = Math.max(abT - dt * 2.5, impactT > 0 ? .02 : 0, hurtT > .3 ? .012 : 0, camPunch.t > .3 ? .008 : 0); U.uAb.value = abT;
}
function lighting() {
  if (atCamp()) {
    // dusk on the Saltreach: the last violet light off the flats, and the camp lit by its own fire and lamps
    G.uSunCol.value.setRGB(.4, .35, .43); G.uSky.value.setRGB(.11, .1, .2); G.uGnd.value.setRGB(.07, .06, .085);
    G.uTorchPos.value.set(CAMP.x, .9, CAMP.z); G.uTorchCol.value.setRGB(1.5, .86, .38).multiplyScalar(.9 + Math.sin(time * 11) * .08 + Math.sin(time * 29) * .05);
  } else {
    const D = run ? dist0() : GATE; G.uSunCol.value.setRGB(...D.sun); G.uSky.value.setRGB(...D.sky); G.uGnd.value.setRGB(.05, .045, .04);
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
  if (state === 'hub' && !talk && curScreen() === 'hub' && !(near && near.id === 'gate')) { // which way the arch is, when it's off the screen
    const [gx, gy] = proj(CAMP.x, 1.6, CAMP.z - 6.6), m = 46, off = gx < m || gx > W - m || gy < 70 || gy > H - m;
    if (off) { const cx = W / 2, cy = H / 2, an = Math.atan2(gy - cy, gx - cx), k = Math.min(Math.abs((W / 2 - m) / (Math.cos(an) || 1e-6)), Math.abs((H / 2 - 74) / (Math.sin(an) || 1e-6))), ax = cx + Math.cos(an) * k, ay = cy + Math.sin(an) * k;
      og.save(); og.globalAlpha = .75 + .25 * Math.sin(time * 4); og.translate(ax, ay); og.rotate(an); og.fillStyle = YEL; og.beginPath(); og.moveTo(16, 0); og.lineTo(-8, -11); og.lineTo(-3, 0); og.lineTo(-8, 11); og.closePath(); og.fill(); og.restore();
      og.font = `800 ${Math.round(12 * TS())}px ${FD}`; og.fillStyle = YEL; og.textAlign = 'center'; og.fillText('HALCYON', ax - Math.cos(an) * 30, ay - Math.sin(an) * 30 + 4); } }
  og.textAlign = 'center'; og.textBaseline = 'alphabetic';
  const placed = []; // numbers that land together stack instead of printing over one another
  for (const t of texts) {
    if (/^[A-Z][A-Z' ]+$/.test(t.s) || t.s.startsWith('Second wind')) continue; // no words shouted over the fight
    let [x, y] = proj(t.x, t.y, t.z); const age = t.age || 0, sc = age < .08 ? 1 + (1 - age / .08) * .35 : 1, sz = (t.big ? 22 : t.s[0] === '"' ? 16 : 17) * sc * TS();
    og.font = `900 ${sz}px ${FD}`; { const w = og.measureText(t.s).width * .5 + 3, h = sz * .82; for (let k = 0; k < 8 && placed.some(r => Math.abs(r[0] - x) < r[2] + w && Math.abs(r[1] - y) < (r[3] + h) * .5); k++) y -= h * .8; placed.push([x, y, w, h]); }
    og.globalAlpha = Math.min(1, t.t * 3); og.lineWidth = 4; og.strokeStyle = 'rgba(0,0,0,.85)'; og.strokeText(t.s, x, y); og.fillStyle = t.c; og.fillText(t.s, x, y);
  }
  og.globalAlpha = 1;
  if (joy) {
    og.globalAlpha = .5; og.strokeStyle = YEL; og.lineWidth = 2; og.setLineDash([4, 6]); og.beginPath(); og.arc(joy.ox, joy.oy, 55, 0, 6.283); og.stroke(); og.setLineDash([]);
    og.globalAlpha = .7; og.fillStyle = 'rgba(63,214,200,.35)'; og.beginPath(); og.arc(joy.ox + jx * 55, joy.oy + jy * 55, 24, 0, 6.283); og.fill(); og.stroke(); og.globalAlpha = 1;
  }
  if (state === 'hub' && curScreen() === 'hub' && !talk) for (const [id, a] of [['calder', calder], ['pell', pell], ['sable', sable], ['kesh', keshC]]) {
    if (!a || !marks[id]) continue; const o = HUB.objs.find(x => x.id === id), [x, y] = proj(a.x, o.head + .35 + Math.sin(time * 4) * .06, a.z);
    og.save(); og.translate(x, y); og.rotate(Math.PI / 4); og.fillStyle = 'rgba(7,8,6,.85)'; og.fillRect(-11, -11, 22, 22); og.strokeStyle = YEL; og.lineWidth = 2; og.strokeRect(-11, -11, 22, 22); og.restore();
    og.fillStyle = YEL; og.font = `900 18px ${FD}`; og.textBaseline = 'middle'; og.fillText('!', x, y + 1); og.textBaseline = 'alphabetic';
  }
  if (barkS && state === 'hub' && curScreen() === 'hub' && !talk) {
    const [x, y] = proj(barkS.a.x, barkS.head + .3, barkS.a.z), al = Math.min(1, barkS.t * 2, (3.4 - barkS.t) * 4);
    og.globalAlpha = al * .92; og.font = `italic ${Math.round(13 * TS())}px "IBM Plex Mono", monospace`; const w = og.measureText(barkS.text).width + 16;
    og.fillStyle = 'rgba(7,8,6,.72)'; og.fillRect(x - w / 2, y - 22, w, 22); og.fillStyle = '#e6e0c8'; og.textAlign = 'center'; og.fillText(barkS.text, x, y - 7); og.textAlign = 'left'; og.globalAlpha = 1;
  }
  if (banner && atCamp() && state === 'hub' && !talk && curScreen() === 'hub') { // at camp: a reading card low on the screen, above the prompt
    const age = banner.T - banner.t, al = Math.min(1, banner.t * 2, age * 5), cw = Math.min(W - 40, 560), fb = Math.min(14, W / 30) * TS(), lines = [];
    og.font = `italic 500 ${fb}px "IBM Plex Mono", monospace`; let cur = ''; for (const w of (banner.b || '').split(' ')) { const t = cur ? cur + ' ' + w : w; if (og.measureText(t).width > cw - 32 && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur);
    const lh = fb * 1.45, ch = (banner.a ? 24 : 0) + lines.length * lh + 18, x0 = W / 2 - cw / 2, y0 = H - (W < H ? 230 : 150) - ch;
    og.globalAlpha = al * .9; og.fillStyle = 'rgba(7,8,6,.86)'; og.fillRect(x0, y0, cw, ch); og.fillStyle = YEL; og.fillRect(x0, y0, 3, ch); og.globalAlpha = al;
    let y = y0 + 12; if (banner.a) { og.font = `900 15px ${FD}`; if (og.letterSpacing !== undefined) og.letterSpacing = '3px'; og.fillStyle = YEL; og.textAlign = 'left'; og.textBaseline = 'top'; og.fillText(banner.a.toUpperCase(), x0 + 16, y); if (og.letterSpacing !== undefined) og.letterSpacing = '0px'; y += 24; }
    og.font = `italic 500 ${fb}px "IBM Plex Mono", monospace`; og.fillStyle = '#e6e0c8'; og.textAlign = 'left'; og.textBaseline = 'top'; for (const L of lines) { og.fillText(L, x0 + 16, y); y += lh; }
    og.textBaseline = 'alphabetic'; og.textAlign = 'center'; og.globalAlpha = 1;
  }
  if (banner && !atCamp() && state !== 'boon' && state !== 'dead' && state !== 'won') {
    // district title card: a bar of static that resolves into the name. Long lines wrap; a long name shrinks to fit
    const age = (banner.T || 2.6) - banner.t, a = Math.min(1, banner.t * 1.6, age * 5), boss = banner.a.includes('ORSOLO') || banner.a.includes('HOLLIS'), bwMax = Math.min(W, 760);
    // in a fight the card has said its piece after a breath: it slides up out of the way and sits small under the district name
    const fight = state === 'play' && ents.some(e => !e.dying && !e.hidden), dk = fight ? clamp((age - 1.5) / .45, 0, 1) : 0, du = dk * dk * (3 - 2 * dk);
    const y = H * (W < H ? .32 : .24) * (1 - du) + (W < H ? 118 : 96) * du, fb = Math.min(15, W / 28) * (1 - .2 * du);
    let fs = (banner.a ? Math.min(62, W / 9) : 18) * (1 - .5 * du); og.font = `900 ${fs}px ${FD}`; if (og.letterSpacing !== undefined) og.letterSpacing = '4px';
    if (banner.a) { const mw = og.measureText(banner.a).width; if (mw > bwMax - 36) { fs *= (bwMax - 36) / mw; og.font = `900 ${fs}px ${FD}`; } }
    og.font = `italic 500 ${fb}px "IBM Plex Mono", monospace`; if (og.letterSpacing !== undefined) og.letterSpacing = '0px'; const lines = []; { let cur = ''; for (const w of (banner.b || '').split(' ')) { const t = cur ? cur + ' ' + w : w; if (og.measureText(t).width > bwMax - 40 && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); }
    const lh = fb * 1.45, extra = Math.max(0, lines.length - 1) * lh;
    og.globalAlpha = a * .75 * (1 - .3 * du); const bw = bwMax * Math.min(1, age * 4) * (1 - .2 * du);
    og.fillStyle = 'rgba(7,8,6,.7)'; og.fillRect(W / 2 - bw / 2, y - fs * .95, bw, fs * 1.75 + extra);
    og.globalAlpha = a; og.fillStyle = boss ? RED : YEL; og.fillRect(W / 2 - bw / 2, y - fs * .95, bw, 2); og.fillRect(W / 2 - bw / 2, y + fs * .8 - 2 + extra, bw, 2);
    const jit = age < .35 ? (Math.random() - .5) * 14 * (1 - age / .35) : 0;
    og.font = `900 ${fs}px ${FD}`; if (og.letterSpacing !== undefined) og.letterSpacing = '4px';
    if (age < .35) { og.fillStyle = 'rgba(162,76,255,.8)'; og.fillText(banner.a, W / 2 + jit + 3, y); og.fillStyle = 'rgba(63,214,200,.8)'; og.fillText(banner.a, W / 2 - jit - 3, y); }
    og.fillStyle = boss ? '#dcd8cf' : '#efe9d2'; og.fillText(banner.a, W / 2 + jit * .3, y); if (og.letterSpacing !== undefined) og.letterSpacing = '0px';
    og.fillStyle = 'rgba(230,224,200,.8)'; og.font = `italic 500 ${fb}px "IBM Plex Mono", monospace`; lines.forEach((L, i) => og.fillText(L, W / 2, y + fs * .55 + i * lh)); og.globalAlpha = 1;
  }
  if (wipeT > 0) { // static wipe between districts
    const n = noiseTex(), k = Math.min(1, wipeT / .45), bands = 14;
    for (let i = 0; i < bands; i++) { const h = H / bands, off = (Math.sin(i * 7.1 + time * 40) * .5 + .5) * .5, w = W * Math.min(1, Math.max(0, k * 1.6 - off)); og.globalAlpha = .95; og.drawImage(n, Math.random() * 60, Math.random() * 30, 60, 30, i % 2 ? W - w : 0, i * h, w, h + 1); }
    og.globalAlpha = 1;
  }
  if (impactT > 0) { og.fillStyle = 'rgba(255,250,235,.06)'; og.fillRect(0, 0, W, H); }
}
function hud() {
  $('sndHint').classList.toggle('hidden', !((state === 'title' || state === 'hub') && O.mus > 0 && A.blocked() && time > 1.5));
  $('fps').classList.toggle('hidden', !O.fps); if (O.fps) $('fps').textContent = fpsNow + ' fps';
  if (state !== 'play' || paused) $('tut').classList.add('hidden');
  const pr = $('prompt');
  if (state === 'hub' && near && !talk && curScreen() === 'hub') {
    const [x, y] = proj(CAMP.x + near.at[0], near.head, CAMP.z + near.at[1]), verb = near.id === 'gate' && !ready ? 'Preparing...' : near.verb;
    const key = near.id + verb + inputMode; if (pr.dataset.k !== key) { pr.dataset.k = key; pr.innerHTML = `${gl('use')}<span><b>${verb}</b><small>${near.name}</small></span>`; pr.classList.remove('go'); void pr.offsetWidth; pr.classList.add('go'); }
    const pin = inputMode === 'touch'; pr.classList.toggle('pin', pin); if (!pin) { pr.style.left = clamp(x, 90, W - 90) + 'px'; pr.style.top = clamp(y, 110, H - 12) + 'px'; } pr.classList.remove('hidden');
  } else { pr.classList.add('hidden'); pr.dataset.k = ''; }
  if (!pl || atCamp() || state === 'boon') return;
  const tt = $('tut'); if (tut && state === 'play') { const i = Math.min(tut.step, TUT.length - 1), txt = inputMode === 'touch' ? (O.left ? TUTT[i].replace('on the left', 'on the right') : TUTT[i]) : TUT[i](); if (tt.dataset.s !== txt) { tt.dataset.s = txt; tt.innerHTML = txt; tt.classList.remove('go'); void tt.offsetWidth; tt.classList.add('go'); } tt.classList.remove('hidden'); } else tt.classList.add('hidden');
  const f = Math.max(0, pl.hp / pl.maxhp);
  $('hpFill').style.width = f * 100 + '%'; $('hpLag').style.width = hpLagV * 100 + '%'; $('hpCrack').style.opacity = Math.max(0, .75 - f) * 1.3;
  $('hpT').textContent = `${Math.ceil(pl.hp)} / ${pl.maxhp}`; $('emb').firstChild.textContent = run.embers;
  $('kills').textContent = run.kills ? `${run.kills} woken` : '';
  $('dist').textContent = dname();
  $('vig').style.opacity = f < .4 ? (.55 + Math.sin(time * 5) * .2) * (1 - f / .4) + .25 : 0; $('hurtF').style.opacity = Math.max(0, hurtT * 2) * (O.flash ? .35 : 1);
  const cb = $('combo'); cb.style.opacity = comboN > 1 && comboT > 0 ? 1 : 0; if (comboN > 1) { cb.firstChild.textContent = comboN; cb.lastChild.style.width = Math.max(0, comboT / 2.2) * 80 + 'px'; }
  if (boss) { const bf = Math.max(0, boss.hp / boss.maxhp) * 100 + '%'; $('boss').querySelector('i').style.width = bf; $('boss').querySelector('u').style.width = bf; }
  const nf = pl.flareCd > 0 ? 1 - pl.flareCd / pl.flareMax : 1, df = pl.dashCh >= pl.dashMax ? 1 : pl.dashCh > 0 ? 1 : pl.dashCd / pl.dashCdMax;
  if (touch) {
    $('bD').classList.toggle('cd', pl.dashCh <= 0); $('bF').classList.toggle('cd', pl.flareCd > 0);
    $('bF').style.setProperty('--p', nf); $('bD').style.setProperty('--p', df); $('bA').style.setProperty('--p', pl.atkCd > 0 ? 1 - pl.atkCd / .52 : 1);
    $('bDn').classList.toggle('hidden', pl.dashMax < 2); $('bDn').textContent = pl.dashCh;
    $('bL').classList.toggle('cd', pl.lyCd > 0); $('bL').style.setProperty('--p', pl.lyCd > 0 ? 1 - pl.lyCd / pl.lyMax : 1);
    $('bS').classList.toggle('cd', pl.spCh <= 0); $('bS').style.setProperty('--p', pl.spCh > 0 ? 1 : pl.spCd / pl.spCdMax); $('bSn').textContent = pl.spCh;
  } else {
    const dp = $('dashP'); if (dp.children.length !== pl.dashMax) dp.innerHTML = '<i></i>'.repeat(pl.dashMax);
    for (let i = 0; i < pl.dashMax; i++) dp.children[i].classList.toggle('on', i < pl.dashCh);
    $('noiseR').style.setProperty('--p', nf);
    $('vesR').style.setProperty('--p', pl.vg); $('vesAb').classList.toggle('full', pl.vg >= 1 && !vesper);
    $('layerR').style.setProperty('--p', pl.lyCd > 0 ? 1 - pl.lyCd / pl.lyMax : 1); $('layerAb').classList.toggle('live', pl.encore > 0 || pl.slip > 0 || pl.shade > 0);
    const sp = $('sparkP'); if (sp.children.length !== pl.spMax) sp.innerHTML = '<i></i>'.repeat(pl.spMax);
    for (let i = 0; i < pl.spMax; i++) { sp.children[i].classList.toggle('on', i < pl.spCh); sp.children[i].classList.toggle('half', i === pl.spCh && pl.spCd / pl.spCdMax > .5); }
  }
}
// light on the ground: a soft teal pool that goes where Ode's torch goes, and a wide amber one round the camp fire
const poolTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.6)'); g.addColorStop(.6, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const mkPool = (col, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: poolTex, color: col, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.scale.setScalar(r); m.renderOrder = -1; m.frustumCulled = false; scene.add(m); return m; };
const torchPool = mkPool(0x4fe8d8, 5.2), firePool = mkPool(0xff9a48, 11); firePool.position.set(CAMP.x, .035, CAMP.z);
// hit flair: a bright streak across the foe where the blow landed, a ring on the floor under it, and a column of light where one goes down
const streakTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 16; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.35, 'rgba(255,255,255,.9)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(.65, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 16);
  const v = x.createLinearGradient(0, 0, 0, 16); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = v; x.fillRect(0, 0, 128, 16); return new THREE.CanvasTexture(c); })();
const HITFX = [], flairGeo = new THREE.PlaneGeometry(1, 1), pillarGeo = new THREE.CylinderGeometry(.5, .5, 1, 10, 1, true);
function hitFx(kind, x, y, z, col, sc, ang = 0) {
  if (O.flash && kind !== 'slash') return; let f = HITFX.find(q => q.t <= 0 && q.kind === kind);
  if (!f) { if (HITFX.length > 28) return; const m = kind === 'pillar' ? new THREE.Mesh(pillarGeo, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }))
      : new THREE.Mesh(flairGeo, new THREE.MeshBasicMaterial({ map: kind === 'slash' ? streakTex : poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: kind !== 'slash', side: THREE.DoubleSide, fog: false }));
    m.frustumCulled = false; m.renderOrder = 4; scene.add(m); f = { m, kind, t: 0 }; HITFX.push(f); }
  f.t = f.life = kind === 'slash' ? .16 : kind === 'ring' ? .32 : .38; f.sc = sc; f.m.material.color.setHex(col); f.m.visible = true; f.m.position.set(x, y, z);
  if (kind === 'slash') { f.m.quaternion.copy(cam.quaternion); f.m.rotateZ(ang); } else if (kind === 'ring') f.m.rotation.set(-Math.PI / 2, 0, 0); else f.m.rotation.set(0, 0, 0);
}
function hitFlairFrame(dt) { for (const f of HITFX) { if (f.t <= 0) continue; f.t -= dt; const u = 1 - Math.max(0, f.t) / f.life;
    if (f.kind === 'slash') { f.m.scale.set(f.sc * (.5 + u * 1.3), f.sc * .16 * (1 - u * .6), 1); f.m.material.opacity = 1 - u * u; }
    else if (f.kind === 'ring') { f.m.scale.setScalar(f.sc * (.4 + u * 1.6)); f.m.material.opacity = .55 * (1 - u); }
    else { f.m.scale.set(f.sc * (1 - u * .8), 2.6 + u * 2.4, f.sc * (1 - u * .8)); f.m.position.y = 1.3 + u * 1.2; f.m.material.opacity = .2 * (1 - u) * (1 - u); }
    if (f.t <= 0) f.m.visible = false; } }
function sceneFx() {
  hitFlairFrame(Math.min(.05, rdtLast));
  { const fl = .9 + Math.sin(time * 9) * .06 + Math.sin(time * 23) * .04, camp = atCamp(); torchPool.visible = !!pa && !(vis && vis.on); if (pa) torchPool.position.set(pa.x + Math.sin(pa.yaw) * .35, .03, pa.z + Math.cos(pa.yaw) * .35);
    torchPool.material.opacity = (camp ? .1 : .2) * fl * (O.q > 0 ? 1 : .8); torchPool.scale.setScalar((camp ? 3.6 : 5.2) * (.97 + fl * .04)); firePool.visible = camp; firePool.material.opacity = .085 * (.9 + Math.sin(time * 11) * .08 + Math.sin(time * 29) * .05); }
  { const b = Math.sin(time * 2.2) > .2 ? 1 : .15; towerLight.material.opacity = b; towerHalo.material.opacity = .2 * b; skyline.visible = !atCamp(); CAMPW.g.visible = atCamp(); }
  const bossRoom = run && (spec().boss || run.ch === 'guardian');
  for (const d of DOORS) { d.seal.visible = (!door || d.shut) && !atCamp(); d.light.visible = door && !d.shut; d.seal.material.opacity = d.shut && door ? .85 : (bossRoom ? .8 : .45) + .2 * Math.sin(time * 6); d.icon.visible = door && !d.shut && !!d.reward && !atCamp(); d.icon.position.y = 3.9 + Math.sin(time * 2.5 + d.x) * .08; }
  PU.uPx.value = H * DPR / Math.max(.01, cam.top - cam.bottom);
  PL[0].n = PL[1].n = 0;
  for (const p of parts) {
    if (p.k == null) { p.k = pKind(p); p.l0 = p.t; p.r = Math.random() * 6.28; p.rv = rnd(-14, 14);
      p.s = p.k === 0 ? (p.air ? rnd(.045, .075) : p.ember ? rnd(.06, .1) : rnd(.08, .17)) : p.k === 1 ? rnd(.08, .15) : rnd(.12, .24); }
    const u = 1 - Math.max(0, p.t) / (p.l0 || 1), L = PL[p.k === 0 ? 0 : 1], i = L.n++;
    let a, sz;
    if (p.k === 0) { a = Math.min(1, p.t * 5) * (p.air ? .55 : 1); sz = p.s * (1 - u * .55); }
    else if (p.k === 1) { a = Math.min(1, p.t * 4); sz = p.s; p.r += p.rv * .016 * (p.y > .03 ? 1 : .1); }
    else { a = .26 * (1 - u) ** 1.7; sz = p.s * (1 + u * 1.6); }
    L.pos[i * 3] = p.x; L.pos[i * 3 + 1] = p.y; L.pos[i * 3 + 2] = p.z; L.col[i * 3] = p.c[0]; L.col[i * 3 + 1] = p.c[1]; L.col[i * 3 + 2] = p.c[2];
    L.dat[i * 4] = a; L.dat[i * 4 + 1] = sz; L.dat[i * 4 + 2] = p.k; L.dat[i * 4 + 3] = p.r;
  }
  for (const L of PL) { L.g.setDrawRange(0, L.n); for (const k of ['position', 'color', 'aD']) L.g.attributes[k].needsUpdate = true; }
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
  fpsN++; fpsT += raw; if (fpsT >= 1) { fpsNow = Math.round(fpsN / fpsT); fpsN = 0; fpsT = 0; if (state === 'play' && !paused && run) run.fps.push(fpsNow); }
  let dt = Math.min(.05, raw); last = now; time += dt; G.uTime.value = time;
  const rdt = raw > 0 && raw < .2 ? raw : .016; rdtLast = rdt; padFrame(rdt); typeFrame(rdt);
  pumpBuilds();
  if (visionQ && !(vis && vis.on)) { if (state !== 'play' || !run) visionQ = null; else if (!talk && !paused) { visionQ.t -= rdt; if (visionQ.t <= 0) { const k = visionQ.k; visionQ = null; startVision(k); } } }
  if (vis && vis.on) { vis.frame(rdt); requestAnimationFrame(frame); return; }
  bleedCD -= rdt; if (run && state === 'play' && !run.bleedTry && time - run.roomT0 > 1.6) { run.bleedTry = 1; bleed(.22, .6); } if (vis && vis.flashing) dt *= .3; // the fight slows while the signal bleeds through
  const frz = state === 'play' && !!talk;
  if (paused || frz) dt = 0;
  if (state === 'play' && O.spd && O.spd < 1) dt *= O.spd;
  if (frz && !paused) { pa.vx = pa.vz = 0; pa.update(rdt, time); for (const e of ents) { e.a.vx = e.a.vz = 0; e.a.update(rdt, time); } }
  if (obSlow > 0 && !paused) { obSlow -= rdt; dt *= .35; }
  if (hitstop > 0) { hitstop -= dt; dt *= .1; }
  impactT -= dt; const flashOn = impactT > 0 && !O.flash; G.uImpact.value = flashOn ? 1 : 0; renderer.setClearColor(flashOn ? 0xe8e4d8 : abyss);
  lighting(); update(dt); sceneFx(); updCamera(frz ? rdt : dt); A.music.update(raw > 0 && raw < .2 ? raw : .016, mood()); { const np = A.music.takeNowPlaying(); if (np) nowPlaying(np); }
  cullActors();
  if (O.q > 0) { gradeFrame(rdt); post.render(scene, cam); } else renderer.render(scene, cam); if (vis && vis.flashing) vis.flashFrame(rdt); portraitFrame(); drawOverlay(); hud(); hintFrame(raw > 0 && raw < .2 ? raw : .016); legend();
  requestAnimationFrame(frame);
}
