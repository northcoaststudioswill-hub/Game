// Recall: the memories from before the Spire, staged in the engine. Kael opens them from the things he keeps in
// his room (game/hub.js): the drawing, the tin, the lamp, the gloves. Each is a short scene on its own set
// (world/before.js) with the people from before (char/before.js), played as a script of beats: cards, lines,
// narration, choices, a shot, a walk, a pose.
//
// THE WORDS ARE CANON. Every line, caption, narration and choice below is quoted from the old game's scripts
// (sootborn: cinema.js PROLOGUE_A/B for the First Fire and Last Bell, issue/story.js for the Table, ff.js for
// the Drill); nothing is new in Kael's voice. The staging (where people stand, the shots, the drill as a thing you
// play) is OURS. The card titles are canon's.
import { Voice } from './voice.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCharacterAsync } from '../char/builder.js';
import { cloneCharacter } from '../char/crowd.js';
import { Animator } from '../anim/animator.js';
import { BEFORE } from '../char/before.js';
import { guardPose } from '../anim/moves.js';
import { buildSquare, buildBay, buildPumpRoom, buildK7 } from '../world/before.js';

// what each memory is, for the hub and the ledger
export const BEFORE_MEMORIES = [
  { id: 'firstfire', name: 'The First Fire', when: 'Eleven months before the furnace' },
  { id: 'serenline', name: 'Seren and the Line', when: 'Three weeks before the furnace' },
  { id: 'theline', name: 'The Line', when: 'Four days before the furnace' },
  { id: 'liftzero', name: 'Lift Zero', when: 'The fourth morning' },
  { id: 'lastbell', name: 'Last Bell', when: 'The heart-furnace' },
  { id: 'table', name: 'The Table', when: 'Half a year after the furnace' },
  { id: 'nogloves', name: 'No Gloves', when: 'Two years after the furnace' },
  { id: 'seatknife', name: 'The Seat Knife', when: 'The night before the lift' },
];

class Skip extends Error {}
const nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const hand = (p, aim, up, pole) => ({ p, aim: nrm(aim), up: nrm(up), pole });
const blade = (p, aim, up, pole) => ({ p, aim: nrm(aim), up: nrm(up), blade: true, pole });
const ease = (u) => u * u * (3 - 2 * u);
const V = (a) => new THREE.Vector3(...a);

// Everyone stood the same way: the same straight arms, the weight on both feet, mirror-true. A crowd of that reads as
// mannequins. Each person gets their own stand from their name: the weight on one leg and the hip dropped to it, the
// elbows a little bent and not alike, and some of them a wrist held in front or a thumb at the belt (OURS)
function ownStand(st, id, keepFeet = false) {
  let h = 2166136261; for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r = (k) => (((h >>> (k * 5)) & 1023) / 1023);
  const s = r(0) < 0.5 ? 1 : -1, w = 0.6 + r(1) * 0.4, kind = /^kael/.test(id) ? 0 : Math.floor(r(2) * 4);
  const o = { ...st, hips: [s * 0.024 * w, -0.016, 0], hipRot: [0, -s * 4 * w, s * 2.6 * w], spine: [2 + r(3) * 2, s * 2 * w, -s * 2 * w], head: [r(4) * 3 - 1, -s * 3 * w, s * 1.5] };
  // the free leg: out a little and forward, turned out more
  const free = s > 0 ? 'fL' : 'fR', fx = s > 0 ? 1 : -1;
  if (!keepFeet) o[free] = { ...st[free], p: [fx * (0.13 + r(5) * 0.03), st[free].p[1], 0.05 + r(6) * 0.05], yaw: fx * (12 + r(7) * 6) };
  const loose = (side, k) => { const sx = side === 'R' ? -1 : 1; return hand([sx * (0.19 + r(k) * 0.02), -0.52 - r(k + 1) * 0.05, 0.05 + r(k + 2) * 0.06], [-sx * 0.08, -1, 0.2 + r(k) * 0.15], [-sx, 0, 0], [sx * 0.4, 0, -0.9]); };
  o.R = loose('R', 8); o.L = loose('L', 11); o.gripR = 0.3 + r(14) * 0.2; o.gripL = 0.3 + r(15) * 0.2;
  if (kind === 1) {   // one wrist held in front, low
    o.R = hand([-0.03, -0.45, 0.15], [0.7, -0.6, 0.2], [0, 0, 1], [-0.7, -0.3, -0.3]); o.L = hand([0.05, -0.48, 0.13], [-0.6, -0.7, 0.2], [0, 0, 1], [0.7, -0.3, -0.3]); o.gripR = 0.55; o.gripL = 0.4;
  } else if (kind === 2) {   // a thumb at the belt, on the side the weight is on
    const sd = s > 0 ? 'R' : 'L', sx = sd === 'R' ? -1 : 1;
    o[sd] = hand([sx * 0.17, -0.34, 0.09], [-sx * 0.3, -0.9, 0.3], [-sx * 0.8, 0, 0.5], [sx * 0.9, -0.1, -0.2]); o['grip' + sd] = 0.6;
  }
  return o;
}

// poses for people who are not fighting: standing, kneeling, lying on the table, a hand raised
export function posesFor(c) {
  const J = c.J, ky = -J.thighR[1] * 0.42 + 0.045,   // knees on the floor, not in it
    lie = -(J.pelvis[1] - 0.13), u = (c.def?.height ?? 1.86) / 1.86, us = (v) => v.map(x => x * u);   // a child's reach is shorter
  const feet = { fR: { p: [-0.1, 0.086, 0], yaw: -7 }, fL: { p: [0.1, 0.086, 0.02], yaw: 7 } };
  const arms = { R: hand([-0.2, -0.56, 0.03], [0.05, -1, 0.12], [1, 0, 0], [-0.4, 0, -0.9]), L: hand([0.2, -0.56, 0.03], [-0.05, -1, 0.12], [-1, 0, 0], [0.4, 0, -0.9]), gripR: 0.35, gripL: 0.35 };
  const stand = { hips: [0, -0.01, 0], hipRot: [0, 0, 0], spine: [2, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], ...arms, ...feet };
  const knees = { fR: { p: [-0.13, 0.15, -0.4], yaw: -6, pitch: 62, knee: [0, -1, 2] }, fL: { p: [0.13, 0.15, -0.42], yaw: 6, pitch: 62, knee: [0, -1, 2] } };   // toes on the floor, not in it
  return {
    stand,
    // a straighter back, chin up: the Authority, the Wardens
    tall: { ...stand, spine: [-2, 0, 0], head: [-3, 0, 0], R: hand([-0.18, -0.5, -0.06], [0.1, -1, 0], [1, 0, 0], [-0.4, 0, -0.9]), L: hand([0.18, -0.5, -0.06], [-0.1, -1, 0], [-1, 0, 0], [0.4, 0, -0.9]) },
    // hands clasped in front: Ilse, waiting
    clasp: { ...stand, R: hand([-0.04, -0.42, 0.2], [0.8, -0.3, 0.2], [0, 0, 1], [-0.7, -0.3, -0.3]), L: hand([0.04, -0.43, 0.19], [-0.8, -0.3, 0.2], [0, 0, 1], [0.7, -0.3, -0.3]), gripR: 0.5, gripL: 0.5 },
    // her hand up to the light, so you can see what is on it
    raise: { ...stand, spine: [-2, 0, 0], head: [-4, 0, 0], R: hand([-0.18, 0.12, 0.26], [0, 1, 0.1], [0, 0, 1], [-0.7, -0.6, 0]), gripR: 0.1 },
    // the ear laid to a pipe: leaning in, the palm still flat on it (Seren at Bank Seven, OURS)
    ear: { ...stand, hips: [0, -0.02, -0.03], spine: [18, -6, 6], neck: [8, 0, 0], head: [6, 0, 14], R: hand([-0.1, -0.02, 0.44], [0, -0.1, 1], [0, 1, 0], [-0.7, -0.5, 0]), gripR: 0.05 },
    // reaching out to someone
    reach: { ...stand, spine: [6, 0, 0], R: hand([-0.12, -0.12, 0.48], [0, -0.1, 1], [0, 1, 0], [-0.7, -0.5, 0]), gripR: 0.2 },
    // both hands up at someone's collar, the head bowed to it: pinning a thing on a man who kneels (the Pinning, ours)
    pin: { ...stand, spine: [10, 0, 0], neck: [6, 0, 0], head: [16, 0, 0], R: hand([-0.07, -0.34, 0.4], [0.4, -0.3, 0.9], [0, 1, 0], [-0.7, -0.5, 0]), L: hand([0.07, -0.35, 0.39], [-0.4, -0.3, 0.9], [0, 1, 0], [0.7, -0.5, 0]), gripR: 0.6, gripL: 0.6 },
    // the halberd held upright at the side
    post: { ...stand, spine: [-2, 0, 0], R: blade([-0.24, -0.34, 0.1], [0, 1, 0.04], [0, 0, 1], [-0.7, -0.4, -0.3]), gripR: 1 },
    kneel: { hips: [0, ky, 0.06], hipRot: [8, 0, 0], spine: [14, 0, 0], neck: [6, 0, 0], head: [8, 0, 0], R: hand([-0.2, -0.5, 0.2], [0, -0.6, 0.8], [1, 0, 0], [-0.6, -0.2, -0.5]), L: hand([0.2, -0.5, 0.2], [0, -0.6, 0.8], [-1, 0, 0], [0.6, -0.2, -0.5]), gripR: 0.4, gripL: 0.4, ...knees },
    // knelt and bent over, the head down
    bowed: { hips: [0, ky - 0.04, 0.1], hipRot: [14, 0, 0], spine: [34, 0, 0], neck: [14, 0, 0], head: [22, 0, 0], R: hand([-0.18, -0.4, 0.34], [0, -1, 0.3], [1, 0, 0], [-0.6, -0.2, -0.5]), L: hand([0.18, -0.4, 0.34], [0, -1, 0.3], [-1, 0, 0], [0.6, -0.2, -0.5]), gripR: 0.7, gripL: 0.7, ...knees },
    // down on one knee, head low: the right knee on the floor, the left foot planted ahead, a hand on that knee (the porters at a bell)
    bowed1: { hips: [0, ky, 0.02], hipRot: [4, 0, 0], spine: [24, 0, 0], neck: [12, 0, 0], head: [22, 0, 0], R: hand([-0.2, -0.52, 0.16], [0, -1, 0.2], [1, 0, 0], [-0.6, -0.2, -0.5]), L: hand([0.15, -0.42, 0.4], [0, -1, 0.35], [-1, 0, 0], [0.6, -0.2, -0.5]), gripR: 0.5, gripL: 0.75,
      fR: knees.fR, fL: { p: [0.15, 0.086, 0.4], yaw: 8, knee: [0, 0.6, 1] } },
    // folded on the grating, after the butt of the halberd
    fold: { hips: [0, ky - 0.1, 0.16], hipRot: [24, 6, 0], spine: [44, 0, 6], neck: [12, 0, 0], head: [20, 10, 0], R: hand([-0.1, -0.2, 0.3], [0.6, -0.4, 0.4], [0, 1, 0], [-0.6, -0.2, -0.5]), L: hand([0.1, -0.22, 0.28], [-0.6, -0.4, 0.4], [0, 1, 0], [0.6, -0.2, -0.5]), gripR: 0.8, gripL: 0.8, ...knees },
    // on his back on the table, under the lamp
    lie: { lieFlag: true, hips: [0, lie, -0.55], hipRot: [-88, 0, 0], spine: [-2, 0, 0], neck: [4, 0, 0], head: [6, 0, 0],
      // the arms laid along the sides, elbows down on the boards, palms flat by the thighs: let go, not held
      R: hand(us([-0.2, -0.5, -0.07]), [0.08, -1, -0.04], [0.1, 0, -1], [-0.3, 0, -1]), L: hand(us([0.2, -0.5, -0.07]), [-0.08, -1, -0.04], [-0.1, 0, -1], [0.3, 0, -1]), gripR: 0.38, gripL: 0.38,
      fR: { p: [-0.11, 0.1, 0.42], yaw: -12, pitch: -66 }, fL: { p: [0.11, 0.1, 0.42], yaw: 12, pitch: -66 } },
    // sick in bed (Tavi): on his back, the head turned a little, hands folded on his stomach
    rest: { lieFlag: true, hips: [0, lie, -0.55], hipRot: [-86, 0, 0], spine: [-2, 0, 0], neck: [6, 6, 0], head: [8, 14, 4],
      R: hand(us([-0.05, -0.3, 0.13]), [0.9, -0.3, 0.1], [0, 0, -1], [-0.8, 0, -0.6]), L: hand(us([0.06, -0.26, 0.15]), [-0.9, -0.2, 0.1], [0, 0, -1], [0.8, 0, -0.6]), gripR: 0.55, gripL: 0.5,
      fR: { p: [-0.1, 0.1, 0.4], yaw: -14, pitch: -64 }, fL: { p: [0.12, 0.12, 0.38], yaw: 16, pitch: -62 } },
    // at the anvil (the forge, OURS): Brand's hammer raised and come down, the right hand; the left on his knee
    hammerUp: { ...stand, hips: [0, -0.03, 0], spine: [16, -8, 0], neck: [4, 0, 0], head: [14, 0, 0], R: blade([-0.26, 0.08, 0.1], [0, 0.55, -0.85], [0, 0.85, 0.5], [-0.9, -0.3, -0.2]), gripR: 1,
      L: hand([0.18, -0.48, 0.2], [0, -1, 0.3], [-1, 0, 0], [0.6, -0.2, -0.5]), gripL: 0.6 },
    hammerDown: { ...stand, hips: [0, -0.05, 0], spine: [22, -6, 0], neck: [4, 0, 0], head: [16, 0, 0], R: blade([-0.12, -0.5, 0.46], [0.1, -0.15, 1], [0, -1, -0.1], [-0.8, -0.3, -0.3]), gripR: 1,
      L: hand([0.18, -0.5, 0.2], [0, -1, 0.3], [-1, 0, 0], [0.6, -0.2, -0.5]), gripL: 0.6 },
    // holding the work on the horn with the tongs, both hands
    tongs: { ...stand, hips: [0, -0.04, 0], spine: [18, 0, 0], neck: [4, 0, 0], head: [16, 0, 0], R: blade([-0.06, -0.52, 0.36], [0.05, -0.32, 1], [-1, 0, 0], [-0.8, -0.4, -0.2]), gripR: 1,
      L: hand([0.04, -0.5, 0.26], [-0.2, -0.3, 1], [0, 1, 0], [0.8, -0.4, -0.2]), gripL: 0.8 },
    // his hands turned over under the lamp
    palms: null,
  };
}

export function makeRecall(renderer, ui, opts = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#070504');
  const pm = new THREE.PMREMGenerator(renderer), envRT = pm.fromScene(new RoomEnvironment(), 0.04); scene.environment = envRT.texture; scene.environmentIntensity = 0.04; pm.dispose();
  const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 90);
  const key = new THREE.DirectionalLight('#ffe0b0', 0); scene.add(key, key.target);
  if (opts.shadows !== false) { key.castShadow = true; const c = key.shadow.camera; c.left = c.bottom = -7; c.right = c.top = 7; c.near = 0.5; c.far = 40; key.shadow.mapSize.set(opts.shadow ?? 1024, opts.shadow ?? 1024); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; }
  // where to walk to: a soft ring of light on the ground
  const marker = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.42, 40), new THREE.MeshBasicMaterial({ color: '#f0c860', transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
  marker.rotation.x = -Math.PI / 2; marker.visible = false; scene.add(marker);
  const SETS = { square: buildSquare, bay: buildBay, pump: buildPumpRoom, k7: buildK7 }, sets = {};
  const templates = new Map(), actors = {}, shelf = {};
  let drilling = false, set = null, t = 0, skipping = false, nextHit = false, busy = false, ctl = null, shake = 0;
  let baseFov = 36;
  const cam = { lens: 1, p: V([0, 2, 6]), a: V([0, 1, 0]), from: null, to: null, u: 1, dur: 0, drift: 0.04 };
  const pressed = new Set();
  const held = { guard: false };

  // ------------------------------------------------------------------ the clock: beats wait on it, and skipping cuts every wait short
  const timers = [];
  const wait = (s) => new Promise((res, rej) => { if (skipping) return rej(new Skip()); timers.push({ at: t + s, res, rej }); });
  const check = () => { if (skipping) throw new Skip(); };

  // ------------------------------------------------------------------ the people
  // the rank and file of a crowd (the crews, the Wardens) are seldom close: built coarser (0.6 against 0.8), so a full square costs less to draw and to load
  const EXTRAS = new Set(['crewA', 'crewB', 'crewC', 'crewD', 'warden']);
  async function actor(id, keyName) {
    let a = actors[id];
    if (a && a.key === keyName) return a;
    // the same name played by another body in an earlier memory: put that one by, and take it up again when it is wanted
    if (a) { a.c.root.visible = false; if (a.halberd) a.halberd.visible = false; shelf[id + '|' + a.key] = a; }
    if (shelf[id + '|' + keyName]) return (actors[id] = shelf[id + '|' + keyName]);
    let c;
    const tpl = templates.get(keyName);
    if (!tpl) { c = await buildCharacterAsync(BEFORE[keyName], { quality: (opts.quality ?? 0.8) * (EXTRAS.has(keyName) ? 0.75 : 1) }, 30); templates.set(keyName, { c, used: false }); }
    if (tpl && tpl.used) c = cloneCharacter(tpl.c); else c = c || tpl.c;
    templates.get(keyName).used = true;
    scene.add(c.root);
    const an = new Animator(c, { scene }); an.rig.ground = ground;
    // no wind indoors: under the Spire's floors a cape hangs (outside, in the ford, it is the wind's)
    if (an.cape) { an.cape.ground = ground; an.cape.wind?.set(0, 0, 0); }
    if (keyName === 'brand') baton(c);
    c.expr?.ready([c.def.rest || 'mask']);
    const P = posesFor(c); P.stand2 = ownStand(P.stand, id + '#', true); P.stand = ownStand(P.stand, id);
    an.guard = P.stand; an.pose = P.stand;
    a = actors[id] = { id, key: keyName, c, an, P, pos: c.root.position, facing: 0, face: c.def.rest || 'mask', walkTo: null, speed: 1.2, lookAt: null, lift: 0 };
    return a;
  }
  // the ground under a point, from the set (the furnace step, the mouth)
  const ground = (x, z) => set?.height ? set.height(x, z) : 0;
  // a halberd for a Warden: held upright at the right hand, the butt near the floor. It lives in the world and follows
  // the hand (a socket-parented pole swings with the wrist and goes through bodies). tilt > 0 drives the butt forward.
  function halberd(a) {
    if (a.halberd) return;
    const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 0.7 }), st = new THREE.MeshStandardMaterial({ color: '#c4c8ce', roughness: 0.38, metalness: 0.6 });
    const inner = new THREE.Group(); g.add(inner);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 2.2, 8), wood); shaft.position.y = 0.2; inner.add(shaft);
    const butt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.1, 8), st); butt.position.y = -0.88; inner.add(butt);
    // the axe: a crescent edge on a neck, flat to the shaft
    const sh = new THREE.Shape(); sh.moveTo(0, -0.07); sh.lineTo(0.08, -0.06); sh.quadraticCurveTo(0.2, -0.16, 0.25, -0.15); sh.quadraticCurveTo(0.2, 0, 0.25, 0.16); sh.quadraticCurveTo(0.2, 0.15, 0.08, 0.06); sh.lineTo(0, 0.07); sh.closePath();
    const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }); hg.translate(0, 0, -0.005); hg.rotateY(-Math.PI / 2);
    const head = new THREE.Mesh(hg, st); head.position.set(0, 1.08, 0.0); inner.add(head);
    const back = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.12, 6), st); back.rotation.x = -Math.PI / 2; back.position.set(0, 1.12, -0.07); inner.add(back);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.32, 8), st); spike.position.y = 1.45; inner.add(spike);
    g.traverse(o => { o.castShadow = true; }); scene.add(g); a.halberd = g; a.hInner = inner; a.tilt = 0; a.tiltWant = 0;
  }
  const _v = new THREE.Vector3();
  function holdHalberd(a, dt) {
    const g = a.halberd; g.visible = a.c.root.visible && !a.noHalberd; if (!g.visible) return;
    a.c.sockets.gripR.getWorldPosition(_v);
    a.tilt += (a.tiltWant - a.tilt) * Math.min(1, dt * 14);
    // the butt never goes into the floor: the shaft slides through the hand instead
    g.position.set(_v.x, Math.max(_v.y, a.pos.y + 0.95), _v.z);
    g.rotation.set(0, a.facing, 0); a.hInner.rotation.x = -a.tilt;
  }
  // Brand's baton: a stick of hardwood with a leather grip, in place of the blade (the def's sword gives the socket)
  function baton(c) {
    const b = c.sockets?.blade?.group; if (!b) return;
    b.children.forEach(o => { o.visible = false; o.userData.tool = 'sword'; });
    const wood = new THREE.MeshStandardMaterial({ color: '#4a3020', roughness: 0.55 }), lea = new THREE.MeshStandardMaterial({ color: '#241a14', roughness: 0.8 });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.021, 0.62, 10), wood); rod.rotation.x = Math.PI / 2; rod.position.z = 0.24; rod.castShadow = true; b.add(rod);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.14, 10), lea); grip.rotation.x = Math.PI / 2; grip.position.z = 0.0; b.add(grip);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), lea); knob.position.z = -0.08; b.add(knob);
    [rod, grip, knob].forEach(o => (o.userData.tool = 'baton'));
  }
  // The forge's tools (OURS): Brand's hammer and the tongs, carried in the blade socket in place of the sword or
  // baton. Socket z runs along the handle, y along the edge: the hammer's face strikes along y.
  function tools(c) {
    const b = c.sockets?.blade?.group; if (!b || b.userData.tools) return; b.userData.tools = true;
    const ash = new THREE.MeshStandardMaterial({ color: '#6a4a30', roughness: 0.6 }), st = new THREE.MeshStandardMaterial({ color: '#2e3034', metalness: 0.8, roughness: 0.45 });
    const hm = new THREE.Group(); hm.userData.tool = 'hammer';
    const hdl = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.38, 8), ash); hdl.rotation.x = Math.PI / 2; hdl.position.z = 0.12; hm.add(hdl);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), st); head.position.z = 0.3; head.position.y = -0.01; hm.add(head);
    const tg = new THREE.Group(); tg.userData.tool = 'tongs';
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.008, 0.5, 6), st); r.rotation.x = Math.PI / 2; r.rotation.y = s * 0.04; r.position.set(s * 0.012, 0, 0.2); tg.add(r);
      const j = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.03, 0.06), st); j.position.set(s * 0.008, 0, 0.46); tg.add(j); }
    [hm, tg].forEach(g => { g.traverse(o => (o.castShadow = true)); g.visible = false; b.add(g); });
  }
  function tool(id, which) {
    const c = actors[id].c, b = c.sockets?.blade?.group; if (!b) return; tools(c);
    b.visible = !!which; b.children.forEach(o => (o.visible = o.userData.tool === which || (which === 'own' && !o.userData.tool)));
    if (which) b.visible = true;
  }
  async function cast(list) {
    for (const k in actors) { actors[k].c.root.visible = false; if (actors[k].halberd) actors[k].halberd.visible = false; if (actors[k].lantern) actors[k].lantern.visible = actors[k].pool.visible = false; }
    for (const [id, keyName, x, z, face, pose] of list) {
      const a = await actor(id, keyName); check();
      a.c.root.visible = true; a.turnTo = null; a.face = a.c.def.rest || 'mask'; place(id, x, z, face); a.walkTo = null; a.lookAt = null; a.an.look = null; a.an.speed = 0; a.an.walk?.set(0, 0, 0);
      a.an.override = null; a.an.guard = a.P[pose || 'stand']; a.an.prev = null; a.an.action = null; a.an.force = true; a.an.replant();
      a.fixedY = false; a.c.root.position.y = ground(x, z); a.c.root.rotation.x = 0; a.an.replant();
      if (keyName === 'warden') { halberd(a); a.tilt = a.tiltWant = 0; a.noHalberd = false; }
      if (a.c.sockets?.blade?.group?.userData.tools) tool(id, keyName === 'brand' ? 'baton' : 'own');
    }
    renderer.compile(scene, camera);
  }
  function place(id, x, z, face) { const a = actors[id]; a.pos.set(x, a.pos.y, z); if (face != null) { a.facing = typeof face === 'string' ? faceTo(a, actors[face].pos) : face; a.c.root.rotation.y = a.facing; } a.an.replant(); a.an.cape?.teleport?.(); }
  const faceTo = (a, p) => Math.atan2(p.x - a.pos.x, p.z - a.pos.z);
  // a held pose: on the feet (stand, tall...) or free of the ground (kneel, lie)
  function pose(id, name, fade = 0.45) {
    const a = actors[id], P = a.P[name], free = /kneel|bowed|fold|lie|rest/.test(name);
    a.an.prev = a.an.pose; a.an.fade = 0; a.an.fadeDur = fade;
    if (free) a.an.override = P; else { a.an.override = null; a.an.guard = P; }
    a.an.force = true; if (!free) a.an.replant();
  }
  function turn(id, to) { const a = actors[id]; a.turnTo = typeof to === 'number' ? to : faceTo(a, Array.isArray(to) ? V([to[0], 0, to[1]]) : actors[to].pos); }
  function look(id, at) {
    const a = actors[id];
    a.lookAt = at == null ? null : Array.isArray(at) ? V(at) : at;
    a.lookSetT = t;
  }
  // walk to a place; resolves on arrival
  function walk(id, x, z, speed = 1.2) {
    const a = actors[id]; a.walkTo = V([x, 0, z]); a.speed = speed;
    return new Promise((res) => { a.arrive = res; });
  }

  // a group reacting, one after another and not as one (OURS): a face, a flinch, a look, each a beat apart
  function react(ids, o = {}) {
    ids.filter(id => actors[id]?.c.root.visible).forEach((id, i) => {
      wait((o.from || 0) + i * (o.step ?? 0.22) + Math.random() * 0.12).then(() => {
        const a = actors[id]; if (!a?.c.root.visible) return;
        if (o.face) a.face = Array.isArray(o.face) ? o.face[i % o.face.length] : o.face;
        if (o.flinch) a.an.hitReact?.(0, o.flinch * (0.7 + Math.random() * 0.5));
        if (o.look !== undefined) look(id, o.look && o.look.isVector3 ? o.look.clone() : o.look);
      }).catch(() => {});
    });
  }
  // ------------------------------------------------------------------ the camera
  // over the shoulder (a cut, as shot and reverse shot are cut): the camera behind `from`'s shoulder (side 1 = his right as he faces), on `to`'s face, worked out
  // from where they actually stand (a walk the player made can end anywhere in its circle)
  function ots(to, from, side = 1, dur = 0, back = 1.3, off = 0.86) {
    const A = actors[to], B = actors[from], ha = A.pos.y + A.c.def.height * 0.93, hb = B.pos.y + B.c.def.height * 0.93;
    const dx = B.pos.x - A.pos.x, dz = B.pos.z - A.pos.z, l = Math.hypot(dx, dz) || 1, nx = dx / l, nz = dz / l;
    // B faces A, along -n: his right hand is (n.z, -n.x)
    // the shoulder asked for, unless someone else stands (or lies) there: then the other, then pulled in tight
    const at = (sd, bk) => [B.pos.x + nx * bk + nz * sd * off, hb + 0.06, B.pos.z + nz * bk - nx * sd * off];
    const room = (p) => { let m = 9; for (const k in actors) { const o = actors[k]; if (o === A || o === B || !o.c.root.visible) continue; m = Math.min(m, Math.hypot(o.pos.x - p[0], o.pos.z - p[2]) - (o.fixedY ? 0.6 : 0)); } return m; };   // (someone lying down takes more room)
    let p = [at(side, back), at(-side, back), at(side, back * 0.7), at(-side, back * 0.7)].find(q => room(q) > 0.55);
    if (!p) p = at(side, back * 0.6);
    shot(p, [A.pos.x, ha - 0.06, A.pos.z], dur, 0.03, 0.74);
  }
  // a close shot from in front of someone, a little off their nose (side > 0: their left)
  function close(id, dist = 1.3, side = 0.4, dur = 1.2) {
    const A = actors[id], h = A.pos.y + A.c.def.height * 0.93, f = A.facing, fx = Math.sin(f), fz = Math.cos(f);
    shot([A.pos.x + fx * dist + fz * side, h - 0.02, A.pos.z + fz * dist - fx * side], [A.pos.x, h - 0.05, A.pos.z], dur);
  }
  // lens: a share of the base field of view. Shot and reverse shot are on a longer lens, so the face being spoken to
  // fills more of the frame and the near shoulder less of it (OURS)
  function shot(p, at, dur = 0, drift = 0.04, lens = 1) {
    cam.lens = lens;
    // a quick move across a long way flies through whatever stands between: cut instead (a slow push-in still glides)
    if (dur && dur < 3 && cam.p.distanceTo(V(p)) > 5.5) dur = 0;
    // and so does a quick swing of the view: half way round, the camera looks at whatever lies between (a crowd at the waist)
    if (dur && dur < 3) { const d0 = cam.a.clone().sub(cam.p).normalize(), d1 = V(at).sub(V(p)).normalize(); if (d0.angleTo(d1) > 1.05) dur = 0; }
    if (!dur) { cam.p.set(...p); cam.a.set(...at); cam.to = null; }
    else { cam.from = [cam.p.clone(), cam.a.clone()]; cam.to = [V(p), V(at)]; cam.u = 0; cam.dur = dur; }
    cam.drift = drift;
  }

  // ------------------------------------------------------------------ words on the screen
  function readTime(s) { return Math.min(9, Math.max(2.4, 1.0 + s.length * 0.052)); }
  async function line(who, text, o = {}) {
    check(); dropLoad();
    ui.sub(who, text, o); opts.note?.(who, text);
    if (who && actors[o.id || who.toLowerCase()]) talking = actors[o.id || who.toLowerCase()];
    lineT0 = t; lineN++;
    nextHit = false; const t0 = t, dur = o.dur ?? Math.max(readTime(text), Voice.len(who, text) + 0.6);
    // the mouth moves for about as long as the words would take to say, not as long as they stay up
    if (talking) talking.talkUntil = t + (Voice.len(who, text) ? dur : Math.min(dur, 0.4 + text.replace(/[^a-z]/gi, '').length * 0.055));
    await new Promise((res, rej) => { const k = () => { if (skipping) return rej(new Skip()); if ((nextHit && t - t0 > 0.3) || t - t0 > dur) return res(); requestAnimationFrame(k); }; k(); });
    if (talking) talking.talkUntil = 0;
    nextHit = false; talking = null;
    ui.sub(null);
    await wait(0.12);
  }
  let talking = null, lineT0 = -9, lineN = 0;
  const NAMES = { kael: 'Kael', kael2: 'Kael', seren: 'Seren', mara: 'Mara', ivo: 'Ivo', tavi: 'Tavi', celestine: 'Celestine', brand: 'Brand', ilse: 'Ilse', nell: 'Nell', vale: 'Vale', tally: 'Tallyman' };
  const say = (id, text, o = {}) => line(NAMES[id] || id, text, { ...o, id });
  const narr = (text, o = {}) => line(null, text, o);
  // Kael's captions, as canon sets them: capitals, the stressed part in italics
  const capt = (text, o = {}) => line(null, text, { ...o, caps: true });
  let loadCard = false;
  const dropLoad = () => { if (loadCard) { loadCard = false; ui.hideCard(); } };
  async function card(title, sub, dur = 3.2) {
    check(); loadCard = false; ui.sub(null); ui.card(title, sub, 0); nextHit = false; const t0 = t;
    await new Promise((res, rej) => { const k = () => { if (skipping) return rej(new Skip()); if ((nextHit && t - t0 > 0.6) || t - t0 > dur) return res(); requestAnimationFrame(k); }; k(); });
    ui.hideCard(); nextHit = false; await wait(0.4);
  }
  async function choose(title, options) {
    check(); dropLoad(); ui.sub(null);
    return new Promise((res, rej) => {
      ctl = { choice: true, rej };
      ui.choice(title, '', options.map((o, i) => ({ name: o, line: '' })), (i) => { ctl = null; res(i); }, false);
    });
  }
  const veil = (v) => { veilOn = v; ui.setVeil(v); };

  // ------------------------------------------------------------------ the scripts
  const S = {
    // ELEVEN MONTHS BEFORE THE FURNACE: the First Fire, Ashgate Square. He asks Seren to marry him with a washer.
    async firstfire() {
      await useSet('square');
      key.color.set('#ffe6b8'); key.intensity = 2.2; key.position.set(-2, 9, -7); key.target.position.set(0, 0, 1.5);
      await cast([['kael', 'kael', -3.6, 5.2, 2.6], ['seren', 'seren', 0.26, 1.86, 2.64], ['ivo', 'ivo', -5.2, -1.2, 1.2], ['mara', 'mara', 4.6, -0.6, -1.8], ['c1', 'crewA', 5.6, 1.8, -2.2], ['c2', 'crewB', -6, 2.4, 1.6]]);
      actors.kael.face = 'mask';
      shot([-6.4, 2.6, 8.8], [-1, 1.2, 1.6]);
      await card('ELEVEN MONTHS BEFORE THE FURNACE', 'The Festival of the First Fire. Ashgate Square.', 4.2);
      veil(false); shot([-5.2, 2.2, 7.6], [-0.6, 1.2, 1.8], 6);
      await narr('Once a year, Cinderwell lights paper lanterns and pretends the Lumen Pillar is the sun. It is the only night anyone stays out past last bell.');
      // the walk to her is his to make
      await control('kael', [-0.5, 2.5], 0.8, 'Walk over to Seren');
      look('kael', actors.seren.c.root.position.clone().setY(1.55)); turn('kael', 'seren');
      look('seren', actors.kael.c.root.position.clone().setY(1.7)); turn('seren', 'kael');
      ots('seren', 'kael', 1);
      await say('seren', "Don't look. It's not finished.");
      look('kael', [0.6, 1.22, 1.2]); shot([-0.9, 1.5, 3.4], [0.6, 1.2, 1.2], 1.2);
      actors.kael.face = 'smirk';
      await say('kael', "It's a sun.");
      look('kael', actors.seren.c.root.position.clone().setY(1.55)); ots('seren', 'kael', 1);
      await say('seren', "It's THE sun. The real one. Orin says it's white-gold, and you can't look straight at it, and it never needs a valve.");
      const k = await choose('', ["I can't look straight at you either. Same problem.", 'Paint me one I can carry, then.', "One day I'll show you the real one."]);
      if (k === 0) { actors.seren.face = 'smirk'; await say('seren', '...That was disgusting.'); await say('seren', 'Say it again.'); }
      else if (k === 1) await say('seren', 'Greedy. You always want the one you can hold.');
      else { actors.seren.face = 'worry'; await say('seren', "Don't promise me the sky, Kael Brennick. Promise me tomorrow. Tomorrow I can use."); }
      shot([-2.0, 1.6, 4.0], [-0.25, 1.2, 2.2], 1.4);
      await narr('You have been carrying it in your pocket for three weeks. A brass washer from Bank Seven, filed smooth on your lunch breaks until it shines like something that matters.');
      pose('kael', 'reach'); actors.kael.face = 'mask'; ots('kael', 'seren', -1);
      await say('kael', "Seren Holloway. I can't give you the sky. But I can give you a perfectly balanced pressure seal.");
      actors.seren.face = 'smirk'; ots('seren', 'kael', 1);
      await say('seren', '...That is the worst proposal in the history of Cinderwell.');
      pose('seren', 'raise');
      actors.seren.face = 'warm';
      await say('seren', 'Aye. Obviously aye. Put it on me before I come to my senses.');
      pose('kael', 'stand'); actors.kael.face = 'smirk';
      // the crew come over
      walk('ivo', -1.6, 3.4, 1.6); walk('mara', 1.4, 3.0, 1.1); walk('c1', 2.2, 2.0, 1.2); walk('c2', -2.4, 2.2, 1.2);
      shot([-0.4, 2.4, 7.2], [-0.2, 1.3, 2.2], 3);
      { const mid = actors.kael.c.root.position.clone().lerp(actors.seren.c.root.position, 0.5).setY(1.45);
        react(['mara', 'c1', 'c2'], { face: 'warm', look: mid, from: 1.4, step: 0.35 }); react(['ivo'], { face: 'grief', look: mid, from: 1.8 });
        wait(2.6).then(() => { if (actors.mara.c.root.visible) pose('mara', 'clasp'); }).catch(() => {}); }   // Mara, for the binding: hands together
      await narr('Mara binds you at the Pillar, in front of the whole crew, with chalk on your hands and Ivo crying louder than anyone.');
      look('ivo', actors.kael.c.root.position.clone().setY(1.6));
      actors.ivo.face = 'grief';
      await say('ivo', "I'm not crying. The square is dusty. The square is VERY dusty.");
      shot([-1.0, 1.5, 3.3], [-0.2, 1.25, 2.3], 1.4);
      // her finger on his wrist; his eyes go down to it, and hers stay on him (OURS)
      pose('seren', 'reach'); actors.seren.face = 'warm'; look('kael', actors.kael.c.root.position.clone().lerp(actors.seren.c.root.position, 0.45).setY(1.05)); actors.kael.face = 'warm';
      await narr('Seren draws the last ray of her sun on your wrist with her finger. "There," she says. "Now you\'ve seen it."', { dur: 6 });
    },

    // LAST BELL: Bay Three, the heart-furnace. The Authority believes in witnesses.
    async lastbell() {
      await useSet('bay');
      key.color.set('#d8c8b0'); key.intensity = 1.0; key.position.set(4, 9, 6); key.target.position.set(0, 0, 0);
      const crew = [['kael', 'kael', 0, 2.0, Math.PI], ['mara', 'mara', -0.8, 2.15, Math.PI], ['ivo', 'ivo', 0.85, 2.1, Math.PI], ['tavi', 'tavi', 0.3, 1.35, Math.PI],
        ['c1', 'crewA', -1.7, 3.0, Math.PI], ['c2', 'crewB', 1.8, 3.1, Math.PI], ['c3', 'crewA', -0.5, 3.5, Math.PI], ['c4', 'crewB', 0.9, 3.7, Math.PI]];
      await cast([...crew, ['seren', 'seren', 0, -1.5, Math.PI], ['wl', 'warden', -0.85, -1.75, 0, 'post'], ['wr', 'warden', 0.85, -1.75, 0, 'post'], ['celestine', 'celestine', 3.0, -2.2, -0.9, 'tall']]);
      actors.kael.face = 'grief';
      shot([4.6, 2.3, 7.4], [0, 1.4, -1.0]);
      await card('LAST BELL', 'Bay Three · The heart-furnace', 3.6);
      veil(false); shot([3.8, 2.0, 6.4], [0, 1.4, -0.6], 7);
      await narr('They did not do it in the dark. The Authority believes in witnesses. All of Crew Three, front row. Tavi too. Especially Tavi.');
      shot([-1.0, 1.45, 0.2], [0.15, 1.35, 1.8], 1.4);
      look('kael', actors.tavi.c.root.position.clone().setY(1.1));
      await say('kael', "Tav. Don't look. Look at me. Look at my boots.");
      look('tavi', actors.seren.c.root.position.clone().setY(1.5));
      actors.tavi.face = 'set';
      await say('tavi', "I'm looking at her. Somebody has to.");
      look('kael', actors.seren.c.root.position.clone().setY(1.5));
      shot([1.6, 1.9, 0.6], [3.0, 1.6, -2.2], 1.8);
      look('celestine', actors.kael.c.root.position.clone().setY(1.6));
      await say('celestine', 'Gratitude, Cinderwell, is not a feeling. It is a practice. One practises.');
      shot([2.6, 2.0, 6.0], [0, 1.3, 1.6], 2.2);
      react(['c3', 'c4', 'c1', 'c2', 'ivo', 'mara'], { face: 'set', step: 0.7, from: 0.6 });   // the hum goes through them from the back
      await narr('Somewhere in the back row, someone starts to hum the shift song. Then another. Then all of Crew Three, low, through closed teeth.');
      actors.celestine.face = 'stern';
      await say('celestine', 'Silence.');
      actors.celestine.face = 'cool';
      // a Warden goes into the crew and drives the halberd's butt into Hollis
      look('wl', actors.c1.c.root.position.clone().setY(1.4));
      await walk('wl', -1.75, 2.2, 2.4); turn('wl', 'c1');
      await wait(0.25); actors.wl.tiltWant = 1.1; await wait(0.12); ui.flash(); shake = 0.5; pose('c1', 'fold', 0.12); actors.c1.an.hitReact(0, 1);
      react(['c3', 'mara', 'ivo', 'c2', 'c4', 'tavi'], { face: ['fear', 'worry'], flinch: 0.35, look: actors.c1.c.root.position.clone().setY(0.6), step: 0.12 });
      actors.kael.face = 'hurt'; await wait(0.5); actors.kael.face = 'grief';
      await narr('A Warden drives a halberd butt into Hollis the welder. He folds without a sound. The humming stops. The silence after is worse.');
      actors.wl.tiltWant = 0; walk('wl', -0.85, -2.9, 1.0);
      // to the furnace
      walk('seren', 0, -2.9, 0.7); walk('wr', 0.85, -2.9, 0.7);
      shot([0, 1.7, 3.4], [0, 1.6, -3.6], 3);
      await wait(2.6);
      set.open(true); set.roar(1); shake = 1.0; ui.flash();
      react(['c3', 'c4', 'c1', 'c2'], { face: 'strain', flinch: 0.6, step: 0.08 }); react(['mara', 'ivo', 'tavi'], { face: 'strain', flinch: 0.4, step: 0.1, from: 0.15 });
      react(['c3', 'c4', 'c1', 'c2', 'mara', 'ivo'], { face: 'grief', look: actors.seren.c.root.position.clone().setY(1.5), from: 2.2, step: 0.4 });
      await narr('The Wardens haul the furnace doors open. The heat hits the back row like a slap. The whole bay turns the color of a wound.');
      await narr('Her boots scrape on the grating. She is not crying. You will hate yourself, later, for being proud of that.');
      turn('seren', 'kael'); look('seren', actors.kael.c.root.position.clone().setY(1.65));
      shot([0.55, 1.6, -1.6], [0, 1.5, -2.9], 1.6);
      actors.seren.face = 'grief';
      await say('seren', 'Hey. Hey, Kael. Look at me. Not at them. At me.');
      actors.seren.face = 'smirk';
      await say('seren', 'You were always too much for this place. Too loud, too proud, too much. Good.');
      actors.seren.face = 'set';
      await say('seren', 'Be too much for THEM.');
      pose('seren', 'raise');
      await narr('She lifts her hand so you can see the brass washer on her finger, catching the fire.');
      pose('seren', 'stand');
      actors.seren.face = 'grief';
      await say('seren', "Balance the bank. And don't you DARE stop breathing.");
      shot([0.6, 1.6, 3.6], [0, 1.55, 2.0], 1.2);
      const k = await choose('', ['SCREAM HER NAME.', 'BREAK FREE. RUN FOR HER.', "HOLD HER EYES. DON'T LET HER BE ALONE."]);
      if (k === 0) { actors.kael.face = 'roar'; await narr("You scream her name until something in your throat tears and the sound turns to nothing. Mara's forearm locks across your chest. She is crying too. You will never forgive her for that. You will never forgive anyone for anything."); }
      else if (k === 1) { actors.kael.face = 'fury'; await walk('kael', 0, 0.4, 2.8); ui.flash(); shake = 0.7; pose('kael', 'fold', 0.1); actors.kael.face = 'hurt'; await narr("Three steps. You make it three steps. A Warden's halberd takes you across the ribs and the grating comes up to meet your face. You taste iron. You crawl. Ivo lands on your back, sobbing, holding you down, saying sorry, sorry, sorry."); }
      else { actors.kael.face = 'grief'; await narr('You hold her eyes. You do not look away. Not for one second of what comes next. Whatever it costs. You owe her that. You owe her everything.'); }
      actors.kael.face = 'grief';
      // she walks the last of it
      turn('seren', Math.PI * 0 + Math.PI); look('seren', null);
      shot([2.4, 1.8, 2.2], [0, 1.5, -3.6], 2.5);
      await walk('seren', 0, -4.35, 0.55);
      await narr('She walks the last of it herself. They do not have to push her. She would not give them that.');
      await walk('seren', 0, -5.85, 0.5);
      set.open(false); await wait(1.0); actors.seren.c.root.visible = false; shake = 1.4; set.roar(1.5); ui.flash();
      react(['ivo', 'tavi', 'mara', 'c1', 'c2', 'c3', 'c4'], { face: 'grief', flinch: 0.3, look: null, step: 0.18 });
      await narr('The doors close.', { dur: 2.6 });
      veil(true); await wait(0.8);
      // the eleven
      const ELEVEN = [['ONE.', 'She steals your bread on the first day of school and denies it with her mouth full.'], ['TWO.', 'Fifteen. Behind the noodle stall. She kisses you first, then tells the whole tier you started it.'],
        ['THREE.', 'She paints her first sun on your bunk wall. Your mother pretends to be angry for a week.'], ['FOUR.', 'The Tier 8 cave-in. She digs you out with her bare hands. She never once mentions it again.'],
        ['FIVE.', '"Kael Brennick, you are the most arrogant man in the Cinders." "Top three." "Top one."'], ['SIX.', 'The washer. Three weeks of lunch breaks. Her face when she sees it.'],
        ['SEVEN.', 'Pressure-bound at the Pillar. Ivo sobbing. Chalk on both your hands.'], ['EIGHT.', "Tavi's fever. Her hand flat on your back, all night, so you would remember to breathe."],
        ['NINE.', 'The clinic fans spinning up. Her laughing into your collar.'], ['TEN.', '"Be too much for them."'], ['ELEVEN.', '']];
      for (const [n, s] of ELEVEN) await card(n, s, n === 'ELEVEN.' ? 3.2 : 3.4);
      // after: ash from the vents
      set.ash(true); actors.seren.c.root.visible = false;
      for (const id of ['c2', 'c3', 'c4']) actors[id].c.root.visible = false;
      place('celestine', 2.6, -1.9, 'kael'); place('wl', 1.8, -2.6, 'kael'); place('wr', 3.4, -2.4, 'kael');
      place('ivo', 1.7, 2.7, Math.PI); place('tavi', -1.4, 2.5, Math.PI); place('mara', -1.7, 2.9, Math.PI); place('c1', -2.6, 3.4, Math.PI); pose('c1', 'stand', 0.01);
      place('kael', 0, 1.6, Math.PI); pose('kael', 'bowed', 0.01); look('kael', null);
      shot([1.6, 1.3, 3.6], [0, 0.9, 1.4]);
      veil(false); await wait(1.0);
      await narr('Ash sifts down from the furnace vents. It lands in your hair. On your hands. You do not brush it off. You will never brush it off.');
      shot([2.4, 1.7, 1.8], [2.6, 1.6, -1.9], 1.2);
      await say('celestine', 'Balanced.');
      look('celestine', actors.kael.c.root.position.clone().setY(1.0));
      await walk('celestine', 0.7, 0.5, 0.9); turn('celestine', 'kael');
      pose('kael', 'kneel'); look('kael', actors.celestine.c.root.position.clone().setY(1.7));
      shot([-0.8, 1.05, 2.6], [0.6, 1.55, 0.5], 1.2);
      await say('celestine', 'You. The loud one.');
      await say('celestine', 'Grief is a luxury item, little soot. You will be invoiced.');
      const k2 = await choose('', ['(Spit at her feet.)', '(Say nothing. Memorize her face.)', "I'll see you again."]);
      if (k2 === 0) { actors.kael.face = 'fury'; await wait(0.3); ui.flash(); shake = 0.8; pose('kael', 'fold', 0.1); actors.kael.face = 'hurt'; await narr('The Warden is faster than thought. You are on the floor again. Your ear is ringing.'); await say('celestine', 'Charming. Invoice him for the cleaning as well.'); }
      else if (k2 === 1) { actors.kael.face = 'set'; shot([0.2, 1.65, 1.2], [0.7, 1.68, 0.5], 1.2); await narr('You memorize her. The exact gold of her eyes. The tiny scar at her hairline, the only flaw on her. The way she smells, like rain you have never felt.'); await say('celestine', '...What an unpleasant stare. Do keep it. It suits the décor.'); }
      else { actors.kael.face = 'set'; await say('celestine', 'Everyone does, eventually.'); await say('celestine', 'From below.'); }
      walk('celestine', 5, -3, 1.1); walk('wl', 5.6, -3.6, 1.1); walk('wr', 6, -2.6, 1.1);
      await wait(1.4); actors.kael.face = 'grief';
      pose('kael', 'bowed'); look('kael', null);
      look('mara', actors.kael.c.root.position.clone().setY(1.0)); walk('mara', -0.7, 2.0, 0.8);
      shot([-1.8, 1.4, 3.6], [-0.2, 1.0, 1.7], 1.6);
      actors.mara.face = 'grief';
      await say('mara', "Kael. Kael, son. Get up. She'd want you up.");
      pose('kael', 'stand', 0.9); await wait(0.8);
      turn('kael', Math.PI); look('kael', [0, 1.6, -5]);
      shot([0.5, 1.7, -0.4], [0, 1.62, 1.6], 1.6); actors.kael.face = 'set';
      await say('kael', 'She told me to breathe.');
      await say('kael', 'So every breath I take now is hers.');
      actors.kael.face = 'fury';
      await say('kael', 'And every breath THEY take is mine.');
      actors.kael.face = 'set';
      await narr('Something in you goes quiet, and stays quiet.');
      await narr('Something else wakes up, and does not go back to sleep.');
      veil(true); await wait(0.9);
      await narr('Two days later, a tin arrives at your door. Authority grey, with a little sun stamped on the lid.');
      await narr('Inside: a cup of ash. Less than you would think. And a brass washer, blackened, still round.');
      await narr('And an invoice. COMMITMENT FUEL — 14 SCRIP, deducted from future wages. GRATITUDE IS BREATH.');
      await narr('They returned the ring. They kept the girl. And they sent you the bill for the fire.');
      await card('SOOTBORN', 'What they call us. What they will remember.', 4);
    },

    // THE TABLE: Pump Room Seven, half a year after the furnace. Ilse makes him an heir.
    async table() {
      await useSet('pump'); set.room('gild');
      key.color.set('#b8c0d8'); key.intensity = 0.25; key.position.set(-3, 6, 4); key.target.position.set(0, 0, 0);
      await cast([['kael', 'kael', -0.9, 1.9, Math.PI * 0.85], ['ilse', 'ilse', 1.0, -0.4, -1.1, 'clasp']]);
      actors.kael.face = 'mask';
      look('ilse', actors.kael.c.root.position.clone().setY(1.6)); look('kael', [0, 0.85, 0]);
      shot([3.2, 2.1, 3.4], [0, 1.0, 0]);
      await card('HALF A YEAR AFTER THE FURNACE', 'Pump Room Seven. Under Tier Six.', 3.6);
      veil(false); shot([2.8, 1.9, 3.0], [0, 1.0, 0], 6);
      await capt('HALF A YEAR AFTER THE FURNACE. PUMP ROOM SEVEN, UNDER TIER SIX. SEALED BY THE COUNT FOR THIRTY YEARS.');
      await capt('SHE HAD CARRIED IT DOWN A PIECE AT A TIME. A TABLE. A LAMP. *EVERYTHING THEY USE ON THEIR OWN CHILDREN AT TWELVE.*');
      shot([1.75, 1.35, -0.35], [1.05, 0.92, -1.25], 1.6);
      await capt('GOLD WIRE, FINER THAN PACKING THREAD. *THAT SPOOL WOULD BUY TIER SIX ITS AIR FOR A YEAR.* SHE HAD STOLEN IT FOR MY SHINS.');
      // on the table
      veil(true); await wait(0.7);
      place('kael', 0, 0.55, 0); actors.kael.fixedY = true; actors.kael.c.root.position.y = 0.83; pose('kael', 'lie', 0.01); look('kael', [0, 2.05, 0.3]);
      place('ilse', 0.75, 0.1, -Math.PI / 2); pose('ilse', 'clasp', 0.01); look('ilse', [0, 0.95, -0.4]);
      shot([1.7, 1.9, 1.7], [0, 0.95, -0.1]); veil(false); await wait(0.6);
      await capt('THE STRAPS ARE NOT FOR THE PAIN.');
      await capt('"THEY ARE FOR THE GROWING. A BONE THAT IS BEING LENGTHENED WILL TRY TO GO BACK TO WHAT IT WAS. *SO WILL YOU.*"');
      shot([0.95, 2.25, 1.3], [0, 0.95, 0.05], 1.8); actors.kael.face = 'hurt';
      walk('ilse', 0.68, 0.72, 0.5).then(() => { turn('ilse', -Math.PI / 2); look('ilse', [0, 0.92, 0.75]); pose('ilse', 'pin', 0.7); }).catch(() => {});   // to his shins
      await capt('FIRST THE BONES.');
      await capt('A CHILD\'S BONES ARE SOFT AND TAKE THE WIRE. MINE HAD TO BE OPENED. *I COUNTED THE PLACES. OF COURSE I COUNTED.*');
      await capt('A FINGER\'S WIDTH A DAY. THE WIRE DOES NOT STRETCH THE BONE. *IT GIVES THE BONE SOMETHING TO CLIMB.*');
      await capt('THERE WERE MORE THAN ELEVEN, AND I HAD TO START AGAIN. *THAT WAS THE FIRST MONTH.*');
      actors.kael.face = 'strain'; shot([-1.05, 1.5, -0.55], [0.1, 0.98, -0.4], 1.6);   /* from across the table: Ilse works facing us, not between us and him */
      pose('ilse', 'stand', 0.5); walk('ilse', 0.66, -0.42, 0.5).then(() => { turn('ilse', -Math.PI / 2); look('ilse', [0, 0.98, -0.38]); pose('ilse', 'pin', 0.7); }).catch(() => {});   // to his throat
      await capt('THEN THE THROAT.');
      await capt('TWENTY YEARS OF FURNACE AIR COMES OUT OF IT IN BLACK THREAD.');
      await capt('I HAD NOT KNOWN THAT WAS WHY EVERYBODY ON MY TIER SOUNDED ALIKE. *I HAD THOUGHT IT WAS ONLY HOW PEOPLE SOUND.*');
      actors.kael.face = 'mask'; shot([-0.75, 1.55, 1.2], [0.3, 0.95, 0.1], 1.4);
      pose('ilse', 'stand', 0.5); walk('ilse', 0.7, 0.18, 0.5).then(() => { turn('ilse', -Math.PI / 2); look('ilse', [0.24, 0.9, 0.2]); pose('ilse', 'reach', 0.6); }).catch(() => {});   // his hand, turned up under the lamp
      await capt('THEN SHE TURNED MY HANDS OVER UNDER THE LAMP.');
      await capt('"AN HEIR HAS NO BURNS ON HIS PALMS. HE HAS NEVER HELD ANYTHING HOT."');
      actors.kael.face = 'fury'; look('kael', actors.ilse.c.root.position.clone().setY(1.55));
      await capt('*NO.* "THEY WILL SEE THEM."');
      await capt('"THEN THEY\'LL SEE THEM. THOSE ARE BANK SEVEN. THOSE ARE THE NIGHT I KEPT FORTY BEDS BREATHING. *TAKE THE REST. NOT THOSE.*"');
      actors.kael.face = 'shut'; shot([-0.35, 1.7, -1.4], [0.1, 1.0, -0.5], 1.6); look('kael', [0, 2.05, 0.3]);
      pose('ilse', 'stand', 0.4); walk('ilse', 0.6, -0.6, 0.5).then(() => { turn('ilse', -Math.PI / 2 - 0.3); look('ilse', [0, 1.02, -0.5]); pose('ilse', 'pin', 0.7); }).catch(() => {});   // over his eyes
      await capt('LAST, THE EYES. IT IS THE ONLY PART DONE AWAKE.');
      await capt('GOLD LEAF, LAID BEHIND THE LENS, SO THE SUN CANNOT BURN WHAT IT WAS NEVER MEANT TO REACH.');
      set.dim(true); await wait(0.2);
      await capt('THEN A MONTH UNDER WRAPPINGS WITH THE LAMP OUT, GROWING. *I WAS NOT IN THAT ROOM FOR MOST OF IT.*');
      // the wrappings off: Gilded
      veil(true); await wait(0.8);
      await cast([['kael2', 'kaelDrill', 0, 1.7, -0.95], ['ilse', 'ilse', 0.55, 2.4, 'kael2', 'reach']]);
      gear('kael2', false, false);
      actors.kael2.face = 'mask'; look('kael2', [0.4, 1.66, 2.25]); look('ilse', actors.kael2.c.root.position.clone().setY(1.7));
      shot([-1.5, 1.72, 2.8], [0.1, 1.62, 1.8]); veil(false); ui.flash();
      await capt('WHEN THE WRAPPINGS CAME OFF SHE WAS HOLDING A BARE LAMP A HAND FROM MY FACE.');
      await capt('IT DID NOT HURT. NOTHING BRIGHT HAS HURT SINCE. *I HAVE NEVER FORGIVEN HOW EASY THAT WAS TO GIVE US.*');
      shot([3.6, 1.3, 4.6], [0.2, 1.2, 1.5], 2.2); look('kael2', null);
      await capt('NINE MONTHS. FIFTEEN MONTHS AFTER THE FURNACE, I STOOD UP.');
      await capt('THE FLOOR WAS FURTHER AWAY THAN I HAD LEFT IT. THE WIRE HAD TAKEN YEARS OFF ME, THE WAY IT KEEPS THEM YOUNG. *MY OWN BOOTS WERE UNDER THE COT. THEY WOULD NEVER FIT AGAIN.*', { dur: 8 });
    },

    // NO GLOVES: Brand, in a sealed pump room. The second year, and the Turn.
    async nogloves() {
      await useSet('pump'); set.room('pit');
      key.color.set('#c8c0b0'); key.intensity = 0.3; key.position.set(-3, 6, 4); key.target.position.set(0, 0, 0);
      await cast([['kael2', 'kaelDrill', -0.2, 1.3, Math.PI * 0.9], ['brand', 'brand', 0.4, -0.6, -0.5]]);
      gear('kael2', true, false);   // he still wears the gloves
      actors.kael2.face = 'mask';
      look('brand', actors.kael2.c.root.position.clone().setY(1.7)); look('kael2', actors.brand.c.root.position.clone().setY(1.75));
      shot([2.6, 1.7, 3.0], [0, 1.4, 0.3]);
      await card('TWO YEARS AFTER THE FURNACE', 'A sealed pump room. Brand.', 3.6);
      veil(false); shot([2.2, 1.65, 2.6], [0, 1.45, 0.3], 6);
      await narr('The second year. I could walk. I could say "granted" without tasting it. I still wore the gloves.');
      shot([-1.7, 1.66, 1.5], [0.4, 1.6, -0.5], 1.2);
      await say('brand', 'Take them off.');
      shot([1.5, 1.66, -0.1], [-0.2, 1.6, 1.3], 1.2);
      await say('kael2', 'Ilse said a year.');
      shot([-1.7, 1.66, 1.5], [0.4, 1.6, -0.5], 1.2);
      await say('brand', 'Ilse is teaching you to pass. I am teaching you to live. Every heir you meet has been handed a blade since he was six and has never once been hit. You have been hit all your breath. That is the only thing you have that they do not. Take them off and use it.');
      { const K = actors.kael2, f = K.facing; look('kael2', V([K.pos.x + Math.sin(f) * 0.45, 1.0, K.pos.z + Math.cos(f) * 0.45])); K.face = 'shut'; }   // he looks at his hands (OURS)
      gear('kael2', false, false); shot([0.0, 1.35, 2.3], [-0.2, 1.05, 1.3], 1.0);
      await wait(1.2);
      look('kael2', actors.brand.c.root.position.clone().setY(1.75)); actors.kael2.face = 'set';
      shot([2.4, 1.6, 2.4], [0.1, 1.4, 0.4], 1.2);
      await say('brand', 'I am going to swing at your head. Do not stop it. You cannot. Step into it and let it go past, and be standing behind me when it lands. They call it the Turn. I call it not being where the halberd is.');
      veil(true); await wait(0.7);
      await card('TWO AND A HALF YEARS AFTER THE FURNACE', 'The pit. Brand. No gloves.', 3.6);
      gear('kael2', false, true);
      place('kael2', 0, 0.9, Math.PI); place('brand', 0, -0.75, 0);
      actors.kael2.an.guard = guardPose(actors.kael2.c.def); actors.kael2.an.replant();
      actors.brand.an.guard = guardPose(actors.brand.c.def); actors.brand.an.replant();
      actors.kael2.face = 'set';
      shot([3.0, 1.6, 0.4], [0, 1.2, 0.05]); veil(false);
      await drill();
      veil(true); await wait(0.7);
      place('kael2', -0.2, 1.0, Math.PI * 0.85); place('brand', 0.5, -0.5, 'kael2');
      actors.kael2.an.guard = actors.kael2.P.stand; actors.brand.an.guard = actors.brand.P.stand; gear('kael2', false, false); actors.kael2.an.replant(); actors.brand.an.replant();
      look('brand', actors.kael2.c.root.position.clone().setY(1.1)); look('kael2', actors.brand.c.root.position.clone().setY(1.75));
      pose('kael2', 'reach', 0.01);
      shot([0.9, 1.5, 1.9], [0.1, 1.25, 0.5]); veil(false);
      await narr('He looked at my palms afterwards, the way a man looks at a tool he sold once. He knew what a valve burn was. He had stood guard over the people who got them.');
      pose('kael2', 'stand');
      shot([-1.8, 1.66, 1.2], [0.5, 1.6, -0.4], 1.2);
      actors.brand.face = 'grief';
      await say('brand', 'I hit a welder from behind once, for humming. He did not turn round. He finished the bar he was on. I have thought about that bar every day since.');
      actors.brand.face = 'stern';
      await say('brand', 'When you get up there, boy, do not let them teach you it was ever a fair fight. It was never a fight. That is what the halberds are for.', { dur: 7 });
    },

    // SEREN AND THE LINE: three weeks before the furnace. Played as her, told from outside in the present tense
    // (canon's rule for a flash where you are somebody else). Every line is the old game's (assay.js, walkSerenLine;
    // part2.js for his two lines after). Where the branch runs and the tee sits, and the staging, are OURS.
    async serenline() {
      await useSet('bay'); set.night(true); set.relay(true); set.knife(true); set.hers(true);
      key.color.set('#8a9ac8'); key.intensity = 0.3; key.position.set(-6, 8, 4); key.target.position.set(-5, 0, -3);
      await cast([['seren', 'seren', -3.4, -1.6, -Math.PI * 0.75], ['orin', 'orin', -3.75, -4.35, Math.PI * 0.8]]);
      look('orin', [-2.3, 1.6, -5.07]); actors.seren.face = 'set'; actors.orin.face = 'worry';
      shot([-1.6, 2.4, 1.2], [-5.2, 0.9, -3.6]);
      await card('THREE WEEKS BEFORE THE FURNACE', 'Bay Three. Seren, alone, after last bell.', 3.8);
      veil(false); shot([-1.8, 2.3, 0.8], [-5.4, 0.9, -3.8], 6);
      await narr('Last bell is an hour gone and the bay is hers. She has told Kael she is checking a gauge. It is nearly true.');
      // a hand on Bank Seven
      shot([-3.2, 3.6, 1.4], [-6.0, 0, -3.6], 1.2, 0);
      await control('seren', [-6.2, -5.0], 0.4, 'Bank Seven is telling her something. Put a hand on it.');
      turn('seren', Math.PI); look('seren', [-6.2, 1.3, -5.8]); pose('seren', 'reach'); actors.seren.face = 'set';
      shot([-4.9, 1.6, -3.9], [-6.2, 1.35, -5.4], 1.2);
      wait(1.9).then(() => { pose('seren', 'ear', 0.9); look('seren', [-7.6, 1.3, -5.7]); }).catch(() => {});   // then her ear
      await narr('Her palm flat on the pipe, first. Then her ear. It is telling her something it has never told the gauge.');
      await narr('There is more going into this bank than comes out of it at the rack. Not much. A breath in every forty.');
      pose('seren', 'stand');
      // the line under the grating
      shot([-4.2, 3.4, 0.4], [-7.2, 0, -3.4], 1.2, 0);
      await control('seren', [-7.3, -3.65], 0.4, 'Follow the line under the grating.');
      turn('seren', [-8.6, -3.0]); look('seren', [-8.5, 0, -3.0]); pose('seren', 'kneel');
      shot([-6.0, 1.7, -2.3], [-7.9, 0.4, -3.3], 1.2);
      await narr('She follows it with her hand, under the grating, to where the main splits. A blind tee, capped, with a wheel nobody has painted a number on.');
      await narr('Somebody built a way round the meter into Bank Seven when the bank was built. Nobody on Crew Three has ever said so. Everybody on Crew Three walks round this grating.');
      pose('seren', 'stand'); look('seren', null);
      // old Orin is still here
      shot([-5.6, 3.2, 0.2], [-3.4, 0, -3.6], 1.2, 0);
      await control('seren', [-3.3, -3.25], 0.4, 'Old Orin is still here. Ask him.');
      turn('seren', 'orin'); look('seren', actors.orin.c.root.position.clone().setY(1.55));
      ots('seren', 'orin', 1);
      await say('seren', 'Orin. The capped tee under Seven. Where does it go?');
      turn('orin', 'seren'); look('orin', actors.seren.c.root.position.clone().setY(1.55));
      ots('orin', 'seren', -1);
      await say('orin', "Forty years I've hung my knife on that board. Don't ask me that one, girl.");
      ots('seren', 'orin', 1); actors.seren.face = 'stern';
      await say('seren', "I'm asking.");
      ots('orin', 'seren', -1);
      await say('orin', "The ward. It fed the fever ward, before the Count shut the fans. Open it and forty beds breathe. And the audit shows a bled line with Crew Three's number on it.");
      await say('orin', "They don't strike a line for that. They strike a crew.");
      turn('orin', [-2.3, -5.07]); look('orin', [-2.3, 1.6, -5.07]);
      shot([-4.9, 1.6, -2.9], [-3.0, 1.55, -4.8], 1.4);
      await narr('He does not look at her while he says it. He looks at the board, and the hooks.');
      actors.seren.face = 'set';
      const k = await choose('', ['The seat board.', 'Back to the tee.']);
      look('orin', null); walk('orin', -2.6, 2.4, 0.6).then(() => { actors.orin.c.root.visible = false; });   // he goes up to his bunk (OURS)
      if (k === 0) {
        shot([-3.8, 3.0, -0.6], [-2.2, 0, -4.4], 1.2, 0);
        await control('seren', [-1.95, -4.72], 0.35, 'The seat board.');
        turn('seren', Math.PI); look('seren', [-2.0, 1.6, -5.07]);
        shot([-1.2, 1.65, -3.6], [-2.0, 1.6, -5.0], 1.2);
        await narr('Her knife is on its hook. Three hundred and six. His is on the next one along.');
        pose('seren', 'reach'); await wait(0.5); set.swing(); actors.seren.face = 'warm'; await wait(0.7); pose('seren', 'stand');
        await narr('She touches his with one finger, so that it swings, and stops it again.');
        actors.seren.face = 'set';
      }
      // back to the tee, and leave it shut
      shot([-2.6, 4.2, 1.2], [-5.0, 0, -3.6], 1.2, 0);
      await control('seren', [-7.9, -3.0], 0.4, 'Back to the tee.');
      turn('seren', [-8.6, -3.0]); look('seren', [-8.5, 0, -3.0]); pose('seren', 'kneel');
      shot([-6.1, 1.5, -1.3], [-8.1, 0.55, -3.0], 1.4);
      await narr('She does not open it. There is nobody in the ward tonight.');
      await narr('But she knows where it is now, and what it costs. And that on the day somebody opens it, there will have to be a name.');
      pose('seren', 'stand'); look('seren', [-7.0, 1.4, -2.0]);
      shot([-7.0, 1.6, -1.9], [-7.9, 1.5, -3.0], 1.2); actors.seren.face = 'set';
      await say('seren', 'Somebody will have to answer for it. Let it be somebody who knew.');
      veil(true); await wait(1.0);
      await narr('Orin told me once that she had come asking about that line, weeks before I ever touched it. I thought he meant she was curious.');
      await narr('She was not curious. She was choosing.', { dur: 5 });
    },

    // THE SEAT KNIFE. Two nights, four years apart. Last bell in Bay Three, forty-two days after the furnace: the
    // knives counted back onto the board; then Brand's forge, the night before the lift, where their blade gets our
    // hook. Every line is canon (the board and its hooks, the count, Orin's forty years, the forge). The staging,
    // the hold to hang the knife and the hold on the tongs are OURS.
    async seatknife() {
      await useSet('bay'); set.knife(false);
      key.color.set('#d8c8b0'); key.intensity = 0.9; key.position.set(-4, 9, 5); key.target.position.set(-2, 0, -4);
      await cast([['kael', 'kael', -2.4, -0.2, Math.PI], ['mara', 'mara', -3.95, -4.25, Math.PI / 2], ['warden', 'warden', -0.95, -4.15, -Math.PI / 2, 'clasp'],
        ['ivo', 'ivo', -1.75, -2.5, Math.PI], ['orin', 'orin', -2.95, -2.15, Math.PI], ['c1', 'crewC', -1.1, -1.4, Math.PI], ['c2', 'crewA', -3.6, -1.3, Math.PI]]);
      actors.warden.noHalberd = true; actors.kael.face = 'mask';
      look('mara', [-2.3, 1.6, -5.0]); look('warden', [-2.3, 1.5, -5.0]);
      shot([0.8, 2.0, 1.6], [-2.4, 1.3, -4.0]);
      await card('LAST BELL', 'Bay Three. Forty-two days after the furnace.', 3.6);
      veil(false); shot([0.4, 1.9, 1.0], [-2.4, 1.35, -4.2], 6);
      await narr('Last bell. Every valve hand on the tier walks their knife back to the board before they walk anywhere else.');
      shot([-1.7, 1.62, -4.55], [-3.95, 1.55, -4.25], 1.2);
      await say('mara', 'Crew Three, by number. Three-oh-one. Three-oh-two.');
      await narr('She calls it in the same voice at every number. I have listened for the place where it changes. It does not change. That is how I know what it costs her.');
      // Ivo hangs his
      walk('ivo', -2.0, -4.72, 0.8); shot([-3.3, 1.75, -2.9], [-2.0, 1.5, -4.8], 2.0);
      await wait(2.2); turn('ivo', Math.PI); look('ivo', [-2.0, 1.75, -5.07]); pose('ivo', 'reach'); await wait(0.7); pose('ivo', 'stand');
      turn('ivo', 'kael'); look('ivo', actors.kael.c.root.position.clone().setY(1.65)); actors.ivo.face = 'warm';
      shot([-2.6, 1.7, -1.0], [-2.0, 1.65, -4.2], 1.0);
      await say('ivo', "Mine's the one with the bent tip. Don't look at it like that. It cuts.");
      look('ivo', [-2.05, 1.6, -5.07]); actors.ivo.face = 'mask';
      react(['orin', 'mara'], { look: V([-2.05, 1.6, -5.07]), from: 1.2, step: 1.1 }); react(['orin', 'mara'], { look: null, from: 3.4, step: 0.9 });   // everybody on the crew does it
      await narr('He hangs it and his eyes go one row down and four along, and come away again. Everybody on the crew does it. Nobody on the crew has said so.');
      look('ivo', null); walk('ivo', -1.0, -3.0, 0.8);
      // Orin
      walk('orin', -2.6, -4.72, 0.7); shot([-3.6, 1.7, -2.9], [-2.6, 1.5, -4.8], 2.0);
      await wait(2.4); turn('orin', Math.PI); look('orin', [-2.6, 1.6, -5.07]); pose('orin', 'reach'); await wait(0.8); pose('orin', 'stand');
      turn('orin', 'kael'); look('orin', actors.kael.c.root.position.clone().setY(1.65)); actors.orin.face = 'warm';
      shot([-2.45, 1.62, -3.15], [-2.6, 1.6, -4.72], 1.0);
      await say('orin', "Forty years I've hung mine on that board. Couldn't tell you what wood it is. Could tell you every number that's gone quiet.");
      await narr('He does not tell me. He never has, to anybody, and it is the kindest thing about him.');
      walk('orin', -3.4, -3.1, 0.7);
      // the Warden
      shot([-1.9, 1.7, -2.8], [-0.95, 1.6, -4.15], 1.2);
      actors.warden.face = 'stern';
      await say('warden', 'Hang it and step back.');
      await narr('He has the sheet and a stub of pencil. He does not look at faces. He looks at hooks. An empty one at first bell is a line struck by morning, and he would be the one to strike it.');
      // you hang yours
      shot([-0.2, 2.6, 1.6], [-2.3, 0.6, -3.0], 0, 0);   /* a cut to the walk: the glide began on the Warden's close-up */
      await control('kael', [-2.3, -4.72], 0.35, 'Walk your knife to the board');
      turn('kael', Math.PI); look('kael', [-2.3, 1.62, -5.07]);
      shot([-1.2, 1.75, -3.0], [-2.3, 1.62, -5.0], 1.0);
      await narr('Three hundred and six. Nobody has hung anything on it. Nobody has taken the hook down either.');
      pose('kael', 'reach');
      await holdKey('Hold {strike} to hang your knife', 1.1);
      set.knife(true); pose('kael', 'stand'); await wait(0.4);
      await narr('Mine is the next one along. I hang it. It swings a little and touches nothing.');
      shot([-1.4, 1.6, -3.1], [-3.95, 1.55, -4.25], 1.0);
      look('mara', actors.kael.c.root.position.clone().setY(1.65));
      await say('mara', 'Three-oh-seven.');
      turn('kael', 'mara'); look('kael', actors.mara.c.root.position.clone().setY(1.6));
      shot([-3.1, 1.66, -3.9], [-2.3, 1.62, -4.72], 1.0);
      await say('kael', 'Aye.');
      look('warden', [-2.3, 1.5, -5.0]); shot([-1.9, 1.7, -2.8], [-0.95, 1.6, -4.15], 1.0);
      await say('warden', 'Tier Six, Crew Three. All seats in. Balanced.');
      look('kael', [-2.3, 1.62, -5.07]); actors.kael.face = 'grief';
      react(['mara', 'ivo', 'orin'], { face: 'grief', look: V([-2.3, 1.55, -5.07]), step: 0.5, from: 0.4 });
      shot([-1.6, 1.62, -3.2], [-2.3, 1.62, -5.0], 1.4);
      await narr('He says it of a board of knives. Forty-two days ago, in this bay, somebody said it of her.');
      veil(true); await wait(0.9);
      // ---------------------------------------- the forge
      await useSet('pump'); set.room('forge'); set.hook(0); set.heat(1);
      key.color.set('#c8b0a0'); key.intensity = 0.2; key.position.set(-3, 6, 4); key.target.position.set(1, 0, 0);
      await cast([['kael2', 'kaelDrill', 1.3, 0.45, Math.PI / 2], ['brand', 'brand', 2.62, -0.22, 0]]);
      gear('kael2', false, false); tool('brand', 'hammer'); actors.kael2.face = 'mask'; actors.brand.face = 'stern';
      look('brand', [2.63, 0.75, 0.45]); look('kael2', [2.2, 0.8, 0.45]);
      shot([0.0, 1.7, 2.6], [2.5, 0.95, 0.3]);
      await card('THE SEAT KNIFE', 'Four years after the furnace. The night before the lift.', 3.8);
      veil(false); shot([0.3, 1.6, 2.3], [2.5, 0.95, 0.3], 6);
      await narr('The night before I went up as Edric Sorrel, Brand took the blade the High Auditor had pinned on me with the sun, and put the last hand of it in a forge.');
      look('brand', actors.kael2.c.root.position.clone().setY(1.7)); look('kael2', actors.brand.c.root.position.clone().setY(1.75));
      ots('brand', 'kael2', 1);
      await say('brand', 'They gave you a ruler. Straight, so that it can be counted. What did you carry below?');
      ots('kael2', 'brand', -1);
      await say('kael2', 'A seat knife. Every valve hand is issued one. A hooked blade the length of your palm, for cutting a seized seat out of a valve body.');
      shot([2.0, 1.3, 1.6], [2.4, 0.8, 0.45], 1.2);
      await narr('It is the only edge soot are allowed. They are numbered. At last bell the knives are counted back onto a board, and a hook left empty on that board is a line struck by morning.');
      actors.kael2.face = 'grief';
      await narr("Seren's was taken off her the night they walked her. I saw it afterwards, in the Warden's tray. Number three hundred and six. Somebody had cleaned it. Nobody hung it back.");
      ots('brand', 'kael2', 1); actors.brand.face = 'grief';
      await say('brand', 'I counted that board for eleven years. I never once asked what the knives were for. Hold the tongs.');
      actors.brand.face = 'stern'; actors.kael2.face = 'set';
      // the work: you hold it on the horn, he brings the hook up out of it
      tool('kael2', 'tongs'); pose('kael2', 'tongs'); look('kael2', [2.6, 0.75, 0.45]); look('brand', [2.63, 0.75, 0.45]);
      shot([1.9, 1.95, 3.2], [2.2, 1.12, 0.2], 1.2);
      await forgeWork();
      shot([2.9, 1.15, 1.5], [2.5, 0.78, 0.4], 1.4);
      await narr('He drew the point out and turned it over the horn until their blade ended in our hook. It took most of the night. He did not speak again until it was in the water.');
      // the water
      pose('kael2', 'stand'); tool('kael2', null); pose('brand', 'stand');
      walk('brand', 2.2, -0.75, 0.6); shot([0.5, 1.75, -2.7], [2.1, 0.95, -0.9], 2.0);
      await wait(1.8); turn('brand', Math.PI); look('brand', [2.2, 0.3, -1.15]); pose('brand', 'reach');
      await wait(0.6); set.quench(); shake = 0.15; await wait(2.2); pose('brand', 'stand');
      turn('brand', 'kael2'); look('brand', actors.kael2.c.root.position.clone().setY(1.7)); look('kael2', actors.brand.c.root.position.clone().setY(1.75));
      ots('brand', 'kael2', 1);
      await say('brand', 'It is still their steel. It will pass any inspection on that Spire. And every time you draw it, you will know which end is yours.');
      shot([2.0, 1.25, 1.3], [2.45, 0.76, 0.45], 1.6); actors.kael2.face = 'mask';
      await narr('I called it the bank hook, because nobody up there would know what a bank was. I carried it five years. It is the blade she broke.', { dur: 8 });
    },

    // THE LINE: four days before the furnace. Tavi's fever in K-7; then Bay Three at second bell, the relay and
    // the bank. (Canon: PROLOGUE_A's fever scene and Seren's plan, PROLOGUE_B's opening. The stealth is the old
    // game's, restaged; the Tallyman's round, his lamp and what happens when it finds you are OURS.)
    async theline() {
      await useSet('k7'); await wait(0);
      key.color.set('#8a9ac8'); key.intensity = 0.35; key.position.set(3, 7, 5); key.target.position.set(-1, 0, -0.5);
      await cast([['tavi', 'tavi', -2.95, -0.25, 0], ['kael', 'kael', 2.1, 1.6, -2.2], ['nell', 'nell', -1.5, -2.0, -0.6], ['seren', 'seren', -0.6, 2.3, 2.75]]);   /* at 0.3, 1.9 she stood in the line of the opening shot, and the camera saw only her hair */
      actors.tavi.fixedY = true; actors.tavi.c.root.position.y = 0.6; clips.length = 0; seen.clear(); pose('tavi', 'rest', 0.01); look('tavi', [-2.9, 2.0, 0]); actors.tavi.face = 'sick';
      actors.kael.face = 'mask'; look('nell', actors.tavi.c.root.position.clone().setY(0.7)); look('seren', actors.tavi.c.root.position.clone().setY(0.7));
      shot([2.6, 1.9, 3.6], [-1.6, 0.9, -0.6]);
      await card('FOUR DAYS BEFORE THE FURNACE', 'The fever comes to Tier Six.', 4.0);
      veil(false); shot([2.2, 1.75, 3.2], [-1.6, 0.9, -0.5], 6);
      await control('kael', [-1.95, -0.1], 0.55, 'Walk over to Tavi');
      turn('kael', [-2.95, -0.25]); look('kael', actors.tavi.c.root.position.clone().setY(0.75));
      pose('kael', 'kneel'); look('tavi', actors.kael.c.root.position.clone().setY(1.0));
      shot([-1.1, 1.15, 1.3], [-2.6, 0.7, -0.4], 1.6);
      await say('tavi', '...Kael? Is it morning? It feels like breathing through a sock.');
      actors.kael.face = 'smirk';
      await say('kael', "Not morning yet, Tav. Sleep. That's an order from your favorite person.");
      actors.tavi.face = 'warm';
      await say('tavi', "Seren's my favorite person.");
      look('seren', actors.tavi.c.root.position.clone().setY(0.7)); shot([-0.4, 1.6, 2.6], [-1.2, 1.1, 0.4], 1.2);
      actors.seren.face = 'warm';
      await say('seren', 'Smart kid.');
      actors.tavi.face = 'sick';
      pose('kael', 'stand'); actors.kael.face = 'mask';
      walk('nell', -1.2, -1.3, 0.8); look('kael', actors.nell.c.root.position.clone().setY(1.6)); turn('kael', [-1.2, -1.3]);
      shot([0.4, 1.65, 0.6], [-1.4, 1.4, -1.2], 1.4);
      await wait(0.6); look('nell', actors.kael.c.root.position.clone().setY(1.65));
      await say('nell', "I'll be honest, because you'd know if I wasn't. The fever isn't what kills them. It's the air.");
      await say('nell', "The Authority cut the clinic to ration pressure a month ago. Forty kids, breathing each other's breath. Tavi's lungs are filling.");
      react(['seren'], { face: 'grief', look: actors.tavi.c.root.position.clone().setY(0.7) }); actors.kael.face = 'grief'; look('kael', actors.tavi.c.root.position.clone().setY(0.75));
      await narr('You have seen the ward. Six cots to a row. You can hear a room full of children working for every breath, and once you have heard it you cannot stop.');
      actors.kael.face = 'set';
      await say('kael', 'Then we get the clinic more air.');
      await say('nell', "From where? Every cubic meter in Cinderwell is counted. Tier 6 doesn't get one breath more than its ration.");
      shot([-0.2, 1.7, 1.9], [-1.0, 1.5, -0.4], 1.2);
      await say('kael', "Not every meter. Bank Seven has a line nobody's allowed to touch. Authority seal. Fat as my arm.");
      await say('kael', "I read its gauge once. That one pipe carries more air than all of Tier 6 put together. Every night. Going somewhere.");
      await walk('seren', -0.3, 0.9, 0.9); look('seren', actors.kael.c.root.position.clone().setY(1.65));
      actors.seren.face = 'fear'; ots('seren', 'kael', 1);
      await say('seren', "It's Authority, Kael. If they so much as see a needle twitch—");
      ots('kael', 'seren', -1);
      await say('kael', 'So we bleed it slow. A sliver, into the clinic line. And we balance the bank again before the morning audit. Nobody sees a thing.');
      react(['seren'], { face: 'fear', from: 2.5 }); react(['nell'], { face: 'worry', look: actors.tavi.c.root.position.clone().setY(0.7), from: 1.2 });
      await narr('Stealing air is the one crime the Authority never forgives. They do not fine you for it. They do not jail you. They commit you to the Array, and the Array runs on fire.');
      look('nell', null); actors.nell.face = 'shut';
      await say('nell', "...I didn't hear any of this. I'll have the ward vents open at second bell.");
      walk('nell', 2.3, 0.6, 1.2).then(() => { if (actors.nell.c.root.visible) actors.nell.c.root.visible = false; });
      turn('kael', 'seren'); look('kael', actors.seren.c.root.position.clone().setY(1.55)); turn('seren', 'kael');
      await wait(0.4); ots('seren', 'kael', 1);
      actors.seren.face = 'worry';
      await say('seren', 'Why you? Why does it always have to be you?');
      const k = await choose('', ["Because I won't watch Tav drown in his own bed.", "Because I'm better at this than anyone they've got.", 'Because one day I want to be the one who decides who breathes.']);
      if (k === 0) { actors.seren.face = 'warm'; await say('seren', "...Aye. That's the answer I married, you idiot. That exact one."); }
      else if (k === 1) await say('seren', "Modest, too. Fine. You are. It's infuriating.");
      else { await say('seren', "...Careful, Kael. That's how they talk."); ots('kael', 'seren', -1); await say('kael', 'Then somebody had better learn the language.'); }
      actors.seren.face = 'set'; ots('seren', 'kael', 1);
      await say('seren', 'Listen. The audit relay is on the east wall, straight across the bay from the door: the grey box with the red lamp. Cut that first, or the bank logs every turn you make.');
      await say('seren', 'Then Valve Bank Seven, on the north wall. Relay, then bank. Say it back.');
      await say('kael', 'Relay, east wall. Then the bank.');
      await say('seren', "Fine. I'll keep watch. Night Tallyman walks Bay Three every hour with a lantern. If he sees you, you're a thief. If he sees me, I'm lost.");
      ots('kael', 'seren', -1); await say('kael', 'And if he sees both of us?');
      actors.seren.face = 'smirk'; ots('seren', 'kael', 1);
      await say('seren', "Then we're newlyweds looking for somewhere private. Try to look embarrassed. Shouldn't be hard.");
      // Bay Three, second bell
      veil(true); await wait(0.8);
      await useSet('bay'); set.night(true); set.relay(true);
      key.color.set('#7080a8'); key.intensity = 0.25; key.position.set(4, 9, 6); key.target.position.set(0, 0, 0);
      await cast([['kael', 'kael', -8.6, 4.5, Math.PI / 2], ['tally', 'tallyman', -3.6, 6.4, Math.PI / 2], ['seren', 'seren', -8.9, 5.6, Math.PI / 2]]);
      lantern(actors.tally);
      actors.kael.face = 'set';
      shot([-4.0, 4.6, 9.3], [-3.0, 0.6, 1.6]);   /* inside the south wall (z 10): from outside it the wall filled the frame */
      await card('Bay Three · Second bell', `Stay out of the lamplight. Cut the relay (east wall, hold ${ui.keys('{strike}')}), then reach Bank Seven.`, 4.5);
      veil(false);
      await sneak();
      // PROLOGUE B, from the top
      place('seren', -4.6, -3.6, 'kael'); actors.seren.c.root.visible = true; actors.tally.c.root.visible = false; lantern(actors.tally, false);
      set.night(false); set.relay(false);
      turn('kael', [-6.2, -5.8]); look('kael', [-6.2, 3.7, -5.4]);
      shot([-3.4, 1.9, -1.2], [-6.0, 2.4, -5.4], 1.6);
      await narr("The forbidden line shudders. A sliver of the Authority's air bleeds sideways, into the clinic line, and runs downhill toward forty sleeping children.");
      look('kael', actors.seren.c.root.position.clone().setY(1.55)); turn('kael', 'seren'); look('seren', actors.kael.c.root.position.clone().setY(1.65));
      shot([-3.4, 1.65, -2.2], [-5.0, 1.5, -4.4], 1.2);
      await say('seren', 'Kael. Did it work?');
      actors.kael.face = 'mask'; look('kael', [-2, 4, -6]);
      await say('kael', 'Listen.');
      await narr('Far off, through the vents: the clinic fans spinning up. Then a cheer, thin and tired, from a ward full of children who can suddenly breathe.', { dur: 6 });
      actors.kael.face = 'smirk'; look('kael', actors.seren.c.root.position.clone().setY(1.55));
      actors.seren.face = 'warm';
      await say('seren', "You're insufferable when you're right.");
      await say('kael', 'Then I plan to be insufferable for a very long time.');
      actors.seren.face = 'worry';
      await say('seren', 'Balance it back before the audit. Promise me. Every night until the fever breaks, and then never again.');
      await say('kael', 'Every night. Balanced by dawn. On my breath.');
      walk('seren', actors.kael.pos.x + 0.35, actors.kael.pos.z - 0.5, 0.6); pose('seren', 'reach');
      shot([-3.8, 1.5, -2.6], [-5.0, 1.45, -4.1], 2.4);
      await narr('She pulls you close by the collar. For a moment, Cinderwell is warm for the right reasons.');
      veil(true); await wait(0.8);
      await card('For three nights, you bled the line and balanced the bank by dawn.', 'On the third night, the fever broke. Tavi asked for bread.', 5);
      await card('On the fourth morning, the audit came early.', 'It did not come by gauge. It came down Lift Zero.', 4.5);
    },

    // LIFT ZERO: the fourth morning. Ashgate Square. (Canon: PROLOGUE_B, from the summons to the sentence.)
    async liftzero() {
      await useSet('square'); set.festival(false); set.easel(false);
      key.color.set('#c8c0d8'); key.intensity = 0.8; key.position.set(-3, 10, 6); key.target.position.set(0, 0, -1);
      const crowd = [['kael', 'kael', -0.5, 1.4, Math.PI], ['mara', 'mara', -1.25, 1.6, Math.PI], ['ivo', 'ivo', 0.35, 1.75, Math.PI], ['tavi', 'tavi', -0.6, 2.25, Math.PI],
        ['seren', 'seren', 1.35, 1.2, Math.PI], ['nell', 'nell', 2.3, 1.7, Math.PI],
        ['c1', 'crewA', -2.2, 1.3, Math.PI], ['c2', 'crewB', -2.9, 2.2, Math.PI], ['c3', 'crewC', 1.3, 2.5, Math.PI], ['c4', 'crewD', -1.6, 3.0, Math.PI],
        ['c5', 'crewA', 3.2, 2.4, Math.PI], ['c6', 'crewC', 0.3, 3.2, Math.PI], ['c7', 'crewD', 2.2, 3.4, Math.PI], ['c8', 'crewB', -3.4, 3.4, Math.PI]];
      await cast([...crowd, ['vale', 'vale', -1.9, -2.6, 0, 'tall'], ['celestine', 'celestine', 0, -12.0, 0, 'tall'], ['wl', 'warden', -1.1, -12.0, 0, 'post'], ['wr', 'warden', 1.1, -12.0, 0, 'post']]);
      for (const id of ['celestine', 'wl', 'wr']) actors[id].c.root.visible = false;
      for (const id of ['celestine', 'wl', 'wr']) if (actors[id].halberd) actors[id].halberd.visible = false;
      actors.kael.face = 'mask';
      shot([5.6, 2.4, 7.6], [0, 1.6, -1.5]);
      await card('THE FOURTH MORNING', 'Ashgate Square.', 3.6);
      veil(false); shot([4.6, 2.2, 6.6], [0, 1.8, -2.5], 7);
      await narr('The whole tier was summoned to Ashgate. Nobody was told why. Nobody needed to be.');
      shake = 0.9; await wait(1.0);
      shot([1.8, 1.7, 4.4], [0, 3.2, -10], 2.2);
      for (const id of ['kael', 'seren', 'mara', 'ivo', 'tavi']) look(id, [0, 3, -13]);
      set.lift(true); ui.flash();
      await narr('Lift Zero opened for the first time in eleven years.');
      for (const id of ['celestine', 'wl', 'wr']) actors[id].c.root.visible = true;
      await narr('Light came out of it like water out of a broken main. Real light. Not Pillar light. It had a color none of you had a word for.');
      // they come down, round the Pillar, into the square
      shot([5.4, 2.0, -1.4], [0.6, 1.6, -8.6]);
      const p1 = walk('celestine', 2.6, -8.6, 0.9).then(() => walk('celestine', 0.4, -3.0, 0.9));
      walk('wl', -2.6, -8.6, 0.9).then(() => walk('wl', -0.7, -3.6, 0.9));
      walk('wr', 3.4, -9.2, 0.9).then(() => walk('wr', 1.6, -3.7, 0.9));
      await narr('They came down in light. Tall and unhurried, robed in white that had never known a smudge. Their skin had never known soot. Their voices had never needed to be raised.');
      shot([3.6, 1.7, -0.6], [0.6, 1.6, -4.6], 2.6);
      await p1; turn('celestine', 0); turn('wl', 0); turn('wr', 0);
      await narr('Standing near them felt like standing near the sun Seren painted. You could not look straight at them. You could not look away.');
      for (const id of ['kael', 'seren', 'mara', 'ivo', 'tavi']) look(id, actors.celestine.c.root.position.clone().setY(1.8));
      look('vale', actors.kael.c.root.position.clone().setY(1.6)); shot([-3.6, 1.6, -0.4], [-1.9, 1.62, -2.6], 1.4);
      await say('vale', 'Kneel for High Auditor Celestine Aurel of the Array Authority.');
      for (const [id] of crowd) { pose(id, 'kneel', 0.5 + Math.random() * 0.5); await wait(0.04); }
      shot([4.4, 3.4, 6.4], [0, 0.8, 0.6]);   /* a cut: the 2.2 s glide from the far side of the Pillar flew through the kneeling crowd, looking at the floor */
      await narr('Cinderwell kneels. It is very good at kneeling.');
      look('celestine', actors.kael.c.root.position.clone().setY(1.0));
      shot([-1.2, 1.4, -0.6], [0.4, 1.7, -3.0], 1.6);
      await say('celestine', 'The Cinders. How... warm it is down here. I had been told. One is never quite prepared for the smell.');
      await say('celestine', 'For three nights, a line that belongs to the Authority lost eleven percent of its pressure. And for three dawns, someone put it back. Very neatly.');
      close('celestine', 1.4, 0.45, 1.0);
      await say('celestine', 'I confess I admire it. A thief who tidies. It is almost civilized.');
      await say('celestine', 'But the account must balance. And an account is not balanced by putting air back. It is balanced by taking something back.');
      await say('vale', 'The bleed was routed through Valve Bank Seven. Crew Three. Night shift.');
      react(crowd.map(c => c[0]).filter(id => !/^(kael|seren|mara)$/.test(id)), { face: ['fear', 'worry'], flinch: 0.25, step: 0.1 });   // the name of the crew lands on all of them
      actors.kael.face = 'fury';
      shot([-1.6, 1.15, -0.2], [-0.6, 0.95, 1.4], 1.0);
      await narr('Your heart is a hammer. Your weight shifts to your feet. Mara feels it before you do.');
      look('mara', actors.kael.c.root.position.clone().setY(1.0));
      actors.mara.face = 'fear';
      await say('mara', "Don't. Kael. Don't you dare.");
      // Seren stands
      pose('seren', 'stand', 0.6); await wait(0.5); look('seren', actors.celestine.c.root.position.clone().setY(1.8));
      await walk('seren', 0.9, -0.9, 0.8); turn('seren', 'celestine');
      shot([2.6, 1.6, 0.6], [0.6, 1.5, -1.6], 1.4);
      actors.seren.face = 'set';
      await say('seren', 'I turned the valve. Alone. Every night.');
      look('kael', actors.seren.c.root.position.clone().setY(1.5)); look('ivo', actors.seren.c.root.position.clone().setY(1.5)); look('tavi', actors.seren.c.root.position.clone().setY(1.5));
      react(crowd.map(c => c[0]).filter(id => !/^(kael|ivo|tavi|seren)$/.test(id)).concat(['vale']), { look: actors.seren.c.root.position.clone().setY(1.5), step: 0.09 });   // every head, not three
      await narr('Every head in the square turns. She does not look at you. She is very, very careful not to look at you.');
      look('celestine', actors.seren.c.root.position.clone().setY(1.55)); turn('celestine', 'seren');
      ots('celestine', 'seren', 1);
      actors.celestine.face = 'smirk';
      await say('celestine', 'Oh, look. The soot has a spine.');
      await say('celestine', 'Your name, little ember?');
      ots('seren', 'celestine', -1, 0, 1.1, 0.9);
      await say('seren', "Seren Holloway. Crew Three. Forty kids are breathing because of me. I'd do it again tonight.");
      ots('celestine', 'seren', 1);
      actors.celestine.face = 'cool';
      await say('celestine', 'There are always forty children. That is rather the problem with you.');
      shot([-1.8, 1.2, 0.2], [-0.5, 1.0, 1.4], 1.2);
      const k = await choose('', ['Stand up. Tell them it was you.', 'Stay down. Let her save you.', 'Will her to look at you.']);
      if (k === 0) { actors.kael.face = 'fury'; pose('kael', 'stand', 0.5); await wait(0.3); pose('kael', 'kneel', 0.25); actors.kael.face = 'hurt'; await narr("You get one knee off the ground. Mara's hand closes on your collar like a vise. Ivo throws his whole weight on your other arm."); await say('mara', "She's already chosen, boy. Don't you make it for nothing."); }
      else if (k === 1) { actors.kael.face = 'shut'; await narr('You stay down. It is the hardest thing you have ever done. You will do it again in your sleep, every night after.'); }
      else { actors.kael.face = 'grief'; turn('seren', 'kael'); look('seren', actors.kael.c.root.position.clone().setY(1.0)); actors.seren.face = 'smirk'; shot([-1.2, 1.4, 0.6], [0.9, 1.55, -0.9], 1.2); await narr('At the last moment, she does. And she smiles at you, like you just told her a terrible joke at a funeral.'); actors.seren.face = 'set'; turn('seren', 'celestine'); }
      look('seren', actors.celestine.c.root.position.clone().setY(1.8));
      shot([1.75, 1.72, 0.5], [0.3, 1.65, -3.0], 1.6);
      await say('celestine', 'Seren Holloway of Crew Three. For theft from the Array, you are committed to the Array. Your breath returns to the covenant.');
      react(['tavi', 'ivo', 'mara', ...crowd.map(c => c[0]).filter(id => !/^(kael|seren|mara|ivo|tavi)$/.test(id))], { face: 'grief', flinch: 0.2, step: 0.15 });
      await say('celestine', 'The heart-furnace, Bay Three, at last bell. Crew Three will attend. Gratitude is best learned up close.', { dur: 6 });
      veil(true); await wait(0.8);
    },
  };

  // gloves on or off; the ram and blade shown or not
  function gear(id, gloved, armed) {
    const c = actors[id].c;
    for (const s of ['R', 'L']) { const h = c.root.getObjectByName('hand' + s); if (h) h.material = gloved ? c.mat.glove : c.mat.skin; }
    if (c.sockets?.blade) c.sockets.blade.group.visible = armed;
    if (c.ram) c.ram.group.visible = armed;
  }

  // The pit: Brand swings at his head, and he has to turn it. Three times clean, and it is done. (Staged as a thing
  // you play: OURS. The taunts are canon.)
  async function drill() {
    const K = actors.kael2, B = actors.brand, TAUNT = ['DO NOT STOP IT. TURN IT.', 'WHERE WERE YOUR FEET?', 'AN HEIR WOULD BE DEAD.', 'AGAIN.'];
    let clean = 0, missed = 0, tries = 0; drilling = true;
    ui.sub(null, `${ui.keys('{parry}')} as his baton comes: <b>the Turn</b>. Three clean.`, { hint: true, stay: true });
    await wait(1.6);
    while (clean < 3 && tries < 12) {
      check(); tries++;
      // squared up
      const fwd = Math.atan2(K.pos.x - B.pos.x, K.pos.z - B.pos.z); B.c.root.rotation.y = B.facing = fwd; K.c.root.rotation.y = K.facing = fwd + Math.PI;
      look('kael2', B.c.root.position.clone().setY(1.7)); look('brand', K.c.root.position.clone().setY(1.7));
      await wait(0.9 + Math.random() * 1.1);
      const act = B.an.play('over') || B.an.play('chain1'); if (!act) break;
      const hitAt = act.clip.hit ? act.clip.hit[0] : 0.35, t0 = t;
      pressed.clear(); let turned = false;
      while (t - t0 < hitAt) { check(); if (pressed.has('guard') || pressed.has('parry') || pressed.has('dodge')) { turned = t - t0 > hitAt - 0.42; break; } await wait(0.016); }
      if (turned) {
        clean++; K.face = 'strike'; K.an.play('turn') || K.an.play('dodge');
        // be standing behind him when it lands: round his side in an arc, never through him
        const a0 = Math.atan2(K.pos.x - B.pos.x, K.pos.z - B.pos.z), r0 = Math.hypot(K.pos.x - B.pos.x, K.pos.z - B.pos.z), side = tries % 2 ? 1 : -1, t1 = t;
        while (t - t1 < 0.34) {
          const u = ease(Math.min(1, (t - t1) / 0.34)), an = a0 + side * Math.PI * u, r = Math.max(0.8, r0 + (0.95 - r0) * u);
          K.pos.set(B.pos.x + Math.sin(an) * r, 0, B.pos.z + Math.cos(an) * r); K.facing = an + Math.PI; K.c.root.rotation.y = K.facing; K.an.replant();
          await wait(0.016);
        }
        ui.pop ? ui.pop('TURNED', innerWidth * 0.5, innerHeight * 0.4, 'gold') : 0;
        await wait(1.0); K.face = 'set';
        // he turns round to face him again
        B.facing = Math.atan2(K.pos.x - B.pos.x, K.pos.z - B.pos.z); B.c.root.rotation.y = B.facing; B.an.replant();
      } else {
        await wait(Math.max(0, hitAt - (t - t0)));
        K.face = 'hurt'; K.an.play('hitFace') || K.an.hitReact(0, 1); ui.hurt(); shake = 0.45;
        ui.taunt(TAUNT[missed++ % TAUNT.length], 2.2);
        await wait(1.1); K.face = 'set';
      }
      ui.sub(null, `${ui.keys('{parry}')} as his baton comes: <b>the Turn</b>. ${clean} of three.`, { hint: true, stay: true });
    }
    drilling = false; ui.sub(null); await wait(0.8);
  }

  // hold a key until the bar fills (the strike key, confirm, or a tap of either to push it on)
  async function holdKey(tip, need = 1.3) {
    const bar = (h) => `${tip.replace('{strike}', ui.keys('{strike}'))} <b>${'▮'.repeat(Math.round(Math.min(need, h) / need * 8))}${'▯'.repeat(8 - Math.round(Math.min(need, h) / need * 8))}</b>`;
    let h = 0; nextHit = false;
    while (h < need) { check(); h += (inpRef?.held('strike') || inpRef?.held('confirm') || inpRef?.held('jump')) ? 0.05 : -0.02; h = Math.max(0, h); if (nextHit) { nextHit = false; h += 0.25; } ui.sub(null, bar(h), { hint: true, stay: true }); await wait(0.05); }
    ui.sub(null);
  }
  // the forge (OURS): while you hold the tongs steady, Brand strikes; each strike brings the hook up a little
  async function forgeWork() {
    const B = actors.brand, N = 9; let n = 0, idle = 0, grip = true; nextHit = false;
    const tip = () => `Hold ${ui.keys('{strike}')} to keep the tongs steady <b>${'▮'.repeat(Math.round(n / N * 8))}${'▯'.repeat(8 - Math.round(n / N * 8))}</b>`;
    while (n < N) {
      check(); ui.sub(null, tip(), { hint: true, stay: true });
      const held = inpRef?.held('strike') || inpRef?.held('confirm') || inpRef?.held('jump') || nextHit;
      if (!held) { idle += 0.05; if (grip) { grip = false; pose('kael2', 'stand'); } if (idle > 4) { ui.taunt('HOLD THE TONGS.', 1.6); idle = 0; } await wait(0.05); continue; }
      nextHit = false; idle = 0; if (!grip) { grip = true; pose('kael2', 'tongs'); }
      pose('brand', 'hammerUp', 0.32); await wait(0.42);
      pose('brand', 'hammerDown', 0.09); await wait(0.09);
      n++; set.strike(); set.hook(n / N); shake = 0.12; B.face = 'strike'; actors.kael2.face = 'set';
      await wait(0.32); B.face = 'stern';
      if (n % 3 === 0) { set.heat(1); await wait(0.4); }
    }
    pose('brand', 'stand'); ui.sub(null); await wait(0.5);
  }

  async function useSet(name) {
    for (const k in sets) sets[k].group.visible = false;
    if (!sets[name]) { sets[name] = SETS[name](); scene.add(sets[name].group); }
    set = sets[name]; set.group.visible = true; set.reset?.();
    scene.fog = name === 'square' ? new THREE.Fog('#0a0810', 18, 44) : name === 'bay' ? new THREE.Fog('#0c0606', 12, 30) : name === 'k7' ? new THREE.Fog('#06050a', 7, 14) : new THREE.Fog('#060506', 8, 18);
    await wait(0);
  }

  // the player walks Kael to a place (camera-relative), with a note of where to go
  async function control(id, to, r, tip) {
    dropLoad(); const a = actors[id]; ctl = { walk: a, to: V([to[0], 0, to[1]]), r }; a.face = 'mask'; inpRef?.showTouch(!!inpRef.touch && (inpRef.mode === 'touch' || matchMedia('(pointer: coarse)').matches));
    marker.position.set(to[0], 0.02, to[1]); marker.visible = true;
    ui.sub(null, `${tip}`, { hint: true, stay: true, walk: true });
    const out = await new Promise((res, rej) => { ctl.res = res; ctl.rej = rej; });
    inpRef?.showTouch(false); ui.sub(null); ctl = null; marker.visible = false; a.walkVel = null; a.an.speed = 0; a.an.walk?.set(0, 0, 0);
    return out;
  }

  // ------------------------------------------------------------------ the Night Tallyman's lamp, and getting past it (OURS)
  const POOL_R = 1.9, POOL_AHEAD = 1.3;
  let stealth = null, inpRef = null;
  function lantern(a, on = true) {
    if (!a.lantern) {
      const g = new THREE.Group();
      const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.18, 8, 1, true), new THREE.MeshStandardMaterial({ color: '#2a2420', metalness: 0.6, roughness: 0.5, wireframe: true }));
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc070').multiplyScalar(1.6), toneMapped: false }));
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.06, 8), new THREE.MeshStandardMaterial({ color: '#2a2420', metalness: 0.6, roughness: 0.5 })); top.position.y = 0.12;
      const L = new THREE.PointLight('#ffb060', 9, 7, 1.4); g.add(cage, flame, top, L);
      // the pool of its light on the grating: what the player has to keep out of
      const pool = new THREE.Mesh(new THREE.CircleGeometry(POOL_R, 40), new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      pool.rotation.x = -Math.PI / 2;
      scene.add(g, pool); a.lantern = g; a.pool = pool;
    }
    a.lantern.visible = a.pool.visible = on;
  }
  function holdLantern(a) {
    if (!a.lantern.visible) return;
    a.c.sockets.gripL.getWorldPosition(_v); a.lantern.position.set(_v.x, Math.max(0.35, _v.y - 0.14), _v.z);
    a.pool.position.set(a.pos.x + Math.sin(a.facing) * POOL_AHEAD, 0.03, a.pos.z + Math.cos(a.facing) * POOL_AHEAD);
    a.pool.material.opacity = 0.13 + Math.sin(t * 9) * 0.015;
  }
  async function patrol() {
    const ROUND = [[-3.6, 6.4], [5.2, 6.4], [5.4, -1.2], [-3.8, -1.4]];
    try { for (let i = 1; stealth; i = (i + 1) % ROUND.length) { await walk('tally', ...ROUND[i], 0.85); if (!stealth) break; await wait(0.9); } } catch (e) { if (!(e instanceof Skip)) throw e; }
  }
  async function sneak() {
    const K = actors.kael, DOOR = [-8.6, 4.5];
    stealth = { caught: false, n: 0 }; patrol();
    const caught = async () => {
      stealth.n++; ui.flash(); K.face = 'hurt'; ui.taunt('THE LAMP FINDS YOU', 1.6); await wait(1.2);
      veil(true); await wait(0.5); place('kael', ...DOOR, Math.PI / 2); K.face = 'set'; stealth.caught = false; veil(false); await wait(0.3);
    };
    try {
      // the relay first: east wall, the grey box with the red lamp
      for (;;) {
        shot([-3.2, 5.0, 8.4], [5.6, 0.7, 0.6], 1.2, 0);   /* inside the south wall (from z 11.5 the wall hid the walk), lower and turned on the east wall, so the relay and its red lamp are in the frame */
        if (await control('kael', [9.25, 1.0], 0.6, 'Walk to the relay on the east wall. Keep out of the lamplight.') === 'caught') { await caught(); continue; }
        // hold to cut it, in the open
        turn('kael', Math.PI / 2); look('kael', [9.9, 1.6, 1.0]); pose('kael', 'reach');
        ui.sub(null, `Hold ${ui.keys('{strike}')} to cut the relay`, { hint: true, stay: true });
        let h = 0;
        while (h < 1.3 && !stealth.caught) { check(); h += (inpRef?.held('strike') || inpRef?.held('confirm') || inpRef?.held('jump') || nextHit) ? 0.05 : -0.02; h = Math.max(0, h); if (nextHit) { nextHit = false; h += 0.25; } ui.sub(null, `Hold ${ui.keys('{strike}')} to cut the relay <b>${'▮'.repeat(Math.round(h / 1.3 * 8))}${'▯'.repeat(8 - Math.round(Math.min(1.3, h) / 1.3 * 8))}</b>`, { hint: true, stay: true }); await wait(0.05); }
        pose('kael', 'stand'); look('kael', null); ui.sub(null);
        if (stealth.caught) { await caught(); continue; }
        set.relay(false); ui.pop ? ui.pop('RELAY CUT', innerWidth * 0.5, innerHeight * 0.4, 'gold') : 0; await wait(0.5);
        break;
      }
      // then the bank, along the north wall
      for (;;) {
        shot([1.0, 7.5, 8.0], [-1.5, 0, -1.5], 1.2, 0);
        if (await control('kael', [-5.6, -4.85], 0.7, 'Walk to Valve Bank Seven, on the north wall.') === 'caught') { await caught(); continue; }
        break;
      }
    } finally { stealth = null; }
  }

  // ------------------------------------------------------------------ life: what people do between the lines (OURS: staging only, no words)
  // A listener turns to whoever speaks (a beat late, each at their own pace) unless the script aimed their eyes during this
  // line; friends nod now and then; with nobody speaking, eyes wander to whoever stands near; every few seconds a body
  // settles its weight. When the Authority speaks, Cinders whose face the script left alone go to worry. Kael's eyes are
  // the script's: he is the one remembering.
  const AUTH = /^(celestine|vale|warden|wl|wr|w\d|tally|auditor)/, HERO = /^kael/;
  const headOf = (b) => b.c.root.position.clone().setY(b.c.root.position.y + b.c.def.height * 0.93);
  const hash = (id) => { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h / 9973; };
  function life(a, dt) {
    const L = a.life ||= { delay: 0.12 + hash(a.id) * 0.5, glance: null, until: 0, next: t + 1 + hash(a.id) * 4, settle: t + 5 + hash(a.id + 's') * 6, nodLine: -1, nodAt: 0 };
    const auth = AUTH.test(a.id), hero = HERO.test(a.id);
    let look = a.lookAt, face = a.face;
    const sp = talking && talking !== a && talking.c.root.visible ? talking : null;
    const near = sp && Math.hypot(sp.pos.x - a.pos.x, sp.pos.z - a.pos.z) < 7;
    const fresh = a.lookAt && (a.lookSetT ?? -9) >= lineT0 - 0.05;   // aimed by the script for this very line
    if (sp && near && t - lineT0 > L.delay && (!a.lookAt || (!fresh && !hero))) {
      look = headOf(sp);
      // a nod, once in a while, for one of your own
      if (L.nodLine !== lineN) { L.nodLine = lineN; L.nodAt = (!auth && !AUTH.test(sp.id) && hash(a.id + lineN) < 0.35) ? t + 0.6 + hash(a.id + 'n' + lineN) * 1.2 : 0; }
      if (L.nodAt && t > L.nodAt && t < L.nodAt + 0.9) look.y -= Math.sin((t - L.nodAt) / 0.9 * Math.PI) * 0.16;
      if (AUTH.test(sp.id) && !auth && (a.face === (a.c.def.rest || 'mask') || a.face === 'mask')) face = 'worry';
    } else if (!sp && !a.lookAt && !a.walkTo) {
      // nobody speaking: the eyes wander
      if (t > L.next) {
        L.next = t + 2.5 + Math.random() * 4; L.until = t + 1.0 + Math.random() * 1.6; L.glance = null;
        const others = Object.values(actors).filter(b => b !== a && b.c.root.visible && Math.hypot(b.pos.x - a.pos.x, b.pos.z - a.pos.z) < 4.5);
        if (others.length && Math.random() < 0.75) L.glance = others[Math.floor(Math.random() * others.length)];
        else { const f = a.facing + (Math.random() - 0.5) * 1.6; L.glance = { at: new THREE.Vector3(a.pos.x + Math.sin(f) * 4, a.pos.y + 1.2 + Math.random() * 0.8, a.pos.z + Math.cos(f) * 4) }; }
      }
      if (L.glance && t < L.until) look = L.glance.at ? L.glance.at : (L.glance.c?.root.visible ? headOf(L.glance) : null);
    }
    // the settle: weight and hands, on the feet that are already planted
    if (t > L.settle) {
      L.settle = t + 6 + Math.random() * 7;
      const an = a.an, P = a.P;
      if (!a.walkTo && !an.override && !an.action && (an.guard === P.stand || an.guard === P.stand2) && P.stand2) {
        an.prev = an.pose; an.fade = 0; an.fadeDur = 1.3; an.guard = an.guard === P.stand ? P.stand2 : P.stand; an.force = true;
      }
    }
    return { look, face };
  }

  // ------------------------------------------------------------------ no clipping: spacing, the set's solid things, a dev log of anything that still goes through
  const MIN_GAP = 0.5, BODY = 0.22, CAM_GAP = 0.42;
  function pushOut(p, r, m) {
    if (!(p.x > r[0] - m && p.x < r[2] + m && p.z > r[1] - m && p.z < r[3] + m)) return false;
    const L = p.x - (r[0] - m), Rr = (r[2] + m) - p.x, N = p.z - (r[1] - m), S2 = (r[3] + m) - p.z, k = Math.min(L, Rr, N, S2);
    if (k === L) p.x = r[0] - m; else if (k === Rr) p.x = r[2] + m; else if (k === N) p.z = r[1] - m; else p.z = r[3] + m;
    return true;
  }
  let clipT = 0, curId = '';
  const clips = [], seen = new Set();
  const flag = (s) => { const k = curId + ':' + s; if (seen.has(k)) return; seen.add(k); clips.push(`${curId} ${t.toFixed(1)}s ${s}`); };
  const _b = new THREE.Vector3();
  function clipCheck() {
    if (!set || veilOn || !busy) return;
    const vis = Object.values(actors).filter(a => a.c.root.visible);
    for (let i = 0; i < vis.length; i++) {
      const a = vis[i];
      for (let j = i + 1; j < vis.length; j++) { const b = vis[j], d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z); if (d < 0.42 && Math.abs(a.pos.y - b.pos.y) < 1) flag(`${a.id}~${b.id} ${d.toFixed(2)}`); }
      if (!a.fixedY && !a.an.override?.lieFlag) for (const r of set.blocks || []) if (a.pos.x > r[0] - 0.12 && a.pos.x < r[2] + 0.12 && a.pos.z > r[1] - 0.12 && a.pos.z < r[3] + 0.12) flag(`${a.id} in block ${r.join(',')}`);
      // nothing of the body under the floor
      // (clones carry bone matrices offset from their bind, so their bones cannot be measured this way; they render true)
      if (!a.fixedY && !a.c.info?.copy) { let lo = 9; for (const o of a.c.skeleton?.bones || Object.values(a.c.bones)) { if (/jaw/i.test(o.name)) continue; o.getWorldPosition(_b); lo = Math.min(lo, _b.y - Math.min(ground(_b.x, _b.z), a.pos.y)); } if (lo < -0.04) flag(`${a.id} under floor ${lo.toFixed(2)}`); }
      if (a.halberd) for (const b of vis) { if (b === a) continue; const d = Math.hypot(a.halberd.position.x - b.pos.x, a.halberd.position.z - b.pos.z); if (d < 0.2 && b.c.root.position.y < 0.5) flag(`halberd ${a.id}~${b.id} ${d.toFixed(2)}`); }
      const dc = Math.hypot(camera.position.x - a.pos.x, camera.position.z - a.pos.z); if (dc < 0.3 && camera.position.y < a.pos.y + a.c.def.height) flag(`camera in ${a.id}`);
    }
    for (const r of set.blocks || []) if (camera.position.x > r[0] && camera.position.x < r[2] && camera.position.z > r[1] && camera.position.z < r[3] && camera.position.y < 1.2) flag('camera in block');
  }
  let veilOn = false;

  const R = {
    scene, camera, clips, actors,
    get busy() { return busy; },
    // dev: where the walk is, for headless checks
    dbg() { return ctl?.walk ? { p: [ctl.walk.pos.x, ctl.walk.pos.z], to: [ctl.to.x, ctl.to.z] } : null; },
    // play one memory; resolves true when it ran to the end, false if it was left early
    async play(id) {
      busy = true; skipping = false; nextHit = false; pressed.clear(); ui.grade('before'); curId = id;
      const m = BEFORE_MEMORIES.find(q => q.id === id); ui.recallBar(m?.name, m?.when);
      if (m) { ui.card(m.name.toUpperCase(), m.when, 0); loadCard = true; }   /* while the people are built: the memory's name on the dark, not a black screen */
      let done = true;
      try { await S[id](); } catch (e) { done = false; if (!(e instanceof Skip)) console.error(e); }
      ui.sub(null); ui.recallBar(null); ui.hideCard(); loadCard = false; if (ui.choiceCb) { ui.choiceCb = null; ui.choiceEl.classList.remove('show'); }
      for (const k in sets) sets[k].reset?.();
      drilling = false; busy = false; skipping = false; ctl = null; marker.visible = false; talking = null;
      return done;
    },
    // let it all go: every set, body, face and shadow this engine built (phones, once a memory is over)
    dispose() {
      const texs = new Set(), add = (v) => { if (v?.isTexture) texs.add(v); };
      scene.traverse(o => {
        o.geometry?.dispose(); if (o.isLight && o.shadow?.map) { o.shadow.map.dispose(); o.shadow.map = null; }
        for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) {
          for (const k in m) add(m[k]); if (m.uniforms) for (const k in m.uniforms) add(m.uniforms[k]?.value); m.dispose();
        }
      });
      for (const a of [...Object.values(actors), ...Object.values(shelf)]) a.c.expr?.cache.forEach(t => { add(t.line); add(t.mask); });
      add(scene.background); texs.forEach(t => t.dispose()); envRT.dispose(); scene.environment = null;
      scene.clear();
    },
    // a tap on the screen: the next line; in the pit, the Turn
    tap() { nextHit = true; if (drilling) pressed.add('guard'); },
    skip() { if (!busy) return; skipping = true; for (const x of timers.splice(0)) x.rej(new Skip()); if (ctl?.rej) ctl.rej(new Skip()); for (const k in actors) { const a = actors[k]; a.walkTo = null; a.arrive?.(); a.arrive = null; } },
    // input from the loop: next line, a choice, the walk, the drill
    input(p, inp) {
      inpRef = inp;
      for (const k of p) pressed.add(k);
      if (p.has('confirm') || p.has('strike') || p.has('jump')) nextHit = true;
      if (ctl?.walk) {
        const m = inp.move, a = ctl.walk, len = Math.min(1, Math.hypot(m.x, m.y));
        // camera-relative: forward is away from the camera
        const f = new THREE.Vector3().subVectors(cam.a, cam.p).setY(0).normalize(), s = new THREE.Vector3(-f.z, 0, f.x);
        const v = f.multiplyScalar(-m.y).add(s.multiplyScalar(m.x)); if (v.lengthSq() > 1) v.normalize();
        a.walkVel = v.multiplyScalar(1.5 * Math.max(len, 0));
        // dev: walk there by itself (headless checks)
        if (R.auto) { const d = ctl.to.clone().sub(a.pos).setY(0); a.walkVel = d.length() > 0.05 ? d.normalize().multiplyScalar(1.5) : null; }
        if (a.pos.distanceTo(ctl.to) < ctl.r) ctl.res();
      }
      if (ui.choiceCb && Math.abs(inp.move.x) > 0.5) { if (!this.navHeld) { this.navHeld = true; ui.choiceSel(ui.choiceI < 0 ? 0 : ui.choiceI + (inp.move.x > 0 ? 1 : -1)); } } else this.navHeld = false;
      if (ui.choiceCb && (p.has('confirm') || p.has('dodge')) && ui.choiceI >= 0) ui.choicePick(ui.choiceI);
    },
    update(dt) {
      t += dt;
      for (let i = timers.length - 1; i >= 0; i--) if (t >= timers[i].at) { const x = timers[i]; timers.splice(i, 1); x.res(); }
      if (stealth && !stealth.caught && !R.ghost && actors.tally && actors.kael?.c.root.visible) {
        const K = actors.kael, T = actors.tally, px = T.pos.x + Math.sin(T.facing) * POOL_AHEAD, pz = T.pos.z + Math.cos(T.facing) * POOL_AHEAD;
        if (Math.hypot(K.pos.x - px, K.pos.z - pz) < POOL_R - 0.15 || Math.hypot(K.pos.x - T.pos.x, K.pos.z - T.pos.z) < 1.1) { stealth.caught = true; ctl?.res?.('caught'); }
      }
      set?.update(dt); if (marker.visible) marker.material.opacity = 0.45 + Math.sin(t * 4) * 0.25;
      for (const k in actors) {
        const a = actors[k]; if (!a.c.root.visible) continue;
        let vx = 0, vz = 0;
        if (a.walkTo) {
          const d = a.walkTo.clone().sub(a.pos).setY(0), l = d.length();
          if (l < 0.06) { a.walkTo = null; a.arrive?.(); a.arrive = null; }
          else { const sp = Math.min(a.speed, l * 3 + 0.2); vx = d.x / l * sp; vz = d.z / l * sp; }
        } else if (ctl?.walk === a && a.walkVel) { vx = a.walkVel.x; vz = a.walkVel.z; }
        if (vx || vz) {
          // steer round the others: a push away from anyone close, and a sidestep so two never meet head on
          const sp = Math.hypot(vx, vz);
          for (const k2 in actors) {
            const b = actors[k2]; if (b === a || !b.c.root.visible) continue;
            const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d = Math.hypot(dx, dz);
            if (d < 1.0 && d > 1e-4 && (dx * vx + dz * vz) < 0.2 * d * sp) {
              const k = (1.0 - d) / 1.0 * sp * 1.6; vx += dx / d * k; vz += dz / d * k;
              const side = (vx * dz - vz * dx) > 0 ? 1 : -1; vx += -dz / d * k * 0.6 * side; vz += dx / d * k * 0.6 * side;
            }
          }
          const s2 = Math.hypot(vx, vz); if (s2 > sp) { vx *= sp / s2; vz *= sp / s2; }
          const x0 = a.pos.x, z0 = a.pos.z;
          a.pos.x += vx * dt; a.pos.z += vz * dt; a.turnTo = Math.atan2(vx, vz);
          // and never through anyone, or anything
          for (const k2 in actors) {
            const b = actors[k2]; if (b === a || !b.c.root.visible) continue;
            const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d = Math.hypot(dx, dz);
            if (d < MIN_GAP && d > 1e-4) { a.pos.x = b.pos.x + dx / d * MIN_GAP; a.pos.z = b.pos.z + dz / d * MIN_GAP; }
          }
          for (const r of set?.blocks || []) pushOut(a.pos, r, BODY);
          // blocked for good (a wall, a crowd): stop there rather than walk on the spot
          if (a.walkTo) { a.stuck = Math.hypot(a.pos.x - x0, a.pos.z - z0) < sp * dt * 0.25 ? (a.stuck || 0) + dt : 0; if (a.stuck > 1.6) { a.stuck = 0; a.walkTo = null; a.arrive?.(); a.arrive = null; } }
        }
        if (!a.fixedY) { const gy = ground(a.pos.x, a.pos.z); a.pos.y += (gy - a.pos.y) * Math.min(1, dt * 12); }
        if (a.halberd) holdHalberd(a, dt);
        if (a.lantern) holdLantern(a);
        a.an.walk = a.an.walk || new THREE.Vector3(); a.an.walk.set(vx, 0, vz); a.an.speed = Math.hypot(vx, vz);
        if (a.turnTo != null) { let d = a.turnTo - a.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); a.facing += d * Math.min(1, dt * 7); a.c.root.rotation.y = a.facing; if (Math.abs(d) < 0.01) a.turnTo = null; }
        const lf = life(a, dt);
        a.an.look = lf.look;
        a.an.update(dt);
        a.c.expr?.update(dt, lf.face, (a.talkUntil || 0) > t);
      }
      // camera: eased moves between shots, a slow drift, a shake that dies away
      if (cam.to) { cam.u = Math.min(1, cam.u + dt / cam.dur); const e = ease(cam.u); cam.p.lerpVectors(cam.from[0], cam.to[0], e); cam.a.lerpVectors(cam.from[1], cam.to[1], e); if (cam.u >= 1) cam.to = null; }
      camera.position.copy(cam.p); camera.position.x += Math.sin(t * 0.23) * cam.drift; camera.position.y += Math.sin(t * 0.31) * cam.drift * 0.4;
      shake = Math.max(0, shake - dt * 1.6);
      if (shake > 0) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * shake * 0.06, (Math.random() - 0.5) * shake * 0.06, 0));
      // the camera never inside anyone
      for (const k in actors) {
        const a = actors[k]; if (!a.c.root.visible || a.c.root.position.y > 0.5) continue;
        const dx = camera.position.x - a.pos.x, dz = camera.position.z - a.pos.z, d = Math.hypot(dx, dz);
        if (d < CAM_GAP && camera.position.y < a.pos.y + a.c.def.height + 0.1 && d > 1e-4) { camera.position.x = a.pos.x + dx / d * CAM_GAP; camera.position.z = a.pos.z + dz / d * CAM_GAP; }
      }
      { const f = baseFov * (cam.lens || 1); if (Math.abs(camera.fov - f) > 0.01) { camera.fov += (f - camera.fov) * (cam.to ? Math.min(1, dt * 6) : 1); camera.updateProjectionMatrix(); } }
      camera.lookAt(cam.a);
      if (opts.clipCheck !== false) { clipT -= dt; if (clipT <= 0) { clipT = 0.2; clipCheck(); } }
    },
    resize() { camera.aspect = innerWidth / innerHeight; baseFov = innerWidth / innerHeight < 1 ? 52 : 36; camera.fov = baseFov * (cam.lens || 1); camera.updateProjectionMatrix(); },
  };
  R.resize();
  return R;
}
