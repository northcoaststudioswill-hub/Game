// Recall: the memories from before the Spire, staged in the engine. Kael opens them from the things he keeps in
// his room (game/hub.js): the drawing, the tin, the lamp, the gloves. Each is a short scene on its own set
// (world/before.js) with the people from before (char/before.js), played as a script of beats: cards, lines,
// narration, choices, a shot, a walk, a pose.
//
// THE WORDS ARE CANON. Every line, caption, narration and choice below is quoted from the old game's scripts
// (sootborn: cinema.js PROLOGUE_A/B for the First Fire and Last Bell, issue/story.js for the Table, ff.js for
// the Drill); nothing is new in Kael's voice. The staging (where people stand, the shots, the drill as a thing you
// play) is OURS. The card titles are canon's.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCharacterAsync } from '../char/builder.js';
import { cloneCharacter } from '../char/crowd.js';
import { Animator } from '../anim/animator.js';
import { BEFORE } from '../char/before.js';
import { guardPose } from '../anim/moves.js';
import { buildSquare, buildBay, buildPumpRoom } from '../world/before.js';

// what each memory is, for the hub and the ledger
export const BEFORE_MEMORIES = [
  { id: 'firstfire', name: 'The First Fire', when: 'Eleven months before the furnace' },
  { id: 'lastbell', name: 'Last Bell', when: 'The heart-furnace' },
  { id: 'table', name: 'The Table', when: 'Half a year after the furnace' },
  { id: 'nogloves', name: 'No Gloves', when: 'Two years after the furnace' },
];

class Skip extends Error {}
const nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const hand = (p, aim, up, pole) => ({ p, aim: nrm(aim), up: nrm(up), pole });
const blade = (p, aim, up, pole) => ({ p, aim: nrm(aim), up: nrm(up), blade: true, pole });
const ease = (u) => u * u * (3 - 2 * u);
const V = (a) => new THREE.Vector3(...a);

// poses for people who are not fighting: standing, kneeling, lying on the table, a hand raised
function posesFor(c) {
  const J = c.J, ky = -J.thighR[1] * 0.42, lie = -(J.pelvis[1] - 0.13);
  const feet = { fR: { p: [-0.1, 0.086, 0], yaw: -7 }, fL: { p: [0.1, 0.086, 0.02], yaw: 7 } };
  const arms = { R: hand([-0.2, -0.56, 0.03], [0.05, -1, 0.12], [1, 0, 0], [-0.4, 0, -0.9]), L: hand([0.2, -0.56, 0.03], [-0.05, -1, 0.12], [-1, 0, 0], [0.4, 0, -0.9]), gripR: 0.35, gripL: 0.35 };
  const stand = { hips: [0, -0.01, 0], hipRot: [0, 0, 0], spine: [2, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], ...arms, ...feet };
  const knees = { fR: { p: [-0.13, 0.1, -0.4], yaw: -6, pitch: 66, knee: [0, -1, 2] }, fL: { p: [0.13, 0.1, -0.42], yaw: 6, pitch: 66, knee: [0, -1, 2] } };
  return {
    stand,
    // a straighter back, chin up: the Authority, the Wardens
    tall: { ...stand, spine: [-2, 0, 0], head: [-3, 0, 0], R: hand([-0.18, -0.5, -0.06], [0.1, -1, 0], [1, 0, 0], [-0.4, 0, -0.9]), L: hand([0.18, -0.5, -0.06], [-0.1, -1, 0], [-1, 0, 0], [0.4, 0, -0.9]) },
    // hands clasped in front: Ilse, waiting
    clasp: { ...stand, R: hand([-0.04, -0.42, 0.2], [0.8, -0.3, 0.2], [0, 0, 1], [-0.7, -0.3, -0.3]), L: hand([0.04, -0.43, 0.19], [-0.8, -0.3, 0.2], [0, 0, 1], [0.7, -0.3, -0.3]), gripR: 0.5, gripL: 0.5 },
    // her hand up to the light, so you can see what is on it
    raise: { ...stand, spine: [-2, 0, 0], head: [-4, 0, 0], R: hand([-0.18, 0.12, 0.26], [0, 1, 0.1], [0, 0, 1], [-0.7, -0.6, 0]), gripR: 0.1 },
    // reaching out to someone
    reach: { ...stand, spine: [6, 0, 0], R: hand([-0.12, -0.12, 0.48], [0, -0.1, 1], [0, 1, 0], [-0.7, -0.5, 0]), gripR: 0.2 },
    // the halberd held upright at the side
    post: { ...stand, spine: [-2, 0, 0], R: blade([-0.24, -0.34, 0.1], [0, 1, 0.04], [0, 0, 1], [-0.7, -0.4, -0.3]), gripR: 1 },
    kneel: { hips: [0, ky, 0.06], hipRot: [8, 0, 0], spine: [14, 0, 0], neck: [6, 0, 0], head: [8, 0, 0], R: hand([-0.2, -0.5, 0.2], [0, -0.6, 0.8], [1, 0, 0], [-0.6, -0.2, -0.5]), L: hand([0.2, -0.5, 0.2], [0, -0.6, 0.8], [-1, 0, 0], [0.6, -0.2, -0.5]), gripR: 0.4, gripL: 0.4, ...knees },
    // knelt and bent over, the head down
    bowed: { hips: [0, ky - 0.04, 0.1], hipRot: [14, 0, 0], spine: [34, 0, 0], neck: [14, 0, 0], head: [22, 0, 0], R: hand([-0.18, -0.4, 0.34], [0, -1, 0.3], [1, 0, 0], [-0.6, -0.2, -0.5]), L: hand([0.18, -0.4, 0.34], [0, -1, 0.3], [-1, 0, 0], [0.6, -0.2, -0.5]), gripR: 0.7, gripL: 0.7, ...knees },
    // folded on the grating, after the butt of the halberd
    fold: { hips: [0, ky - 0.1, 0.16], hipRot: [24, 6, 0], spine: [44, 0, 6], neck: [12, 0, 0], head: [20, 10, 0], R: hand([-0.1, -0.2, 0.3], [0.6, -0.4, 0.4], [0, 1, 0], [-0.6, -0.2, -0.5]), L: hand([0.1, -0.22, 0.28], [-0.6, -0.4, 0.4], [0, 1, 0], [0.6, -0.2, -0.5]), gripR: 0.8, gripL: 0.8, ...knees },
    // on his back on the table, under the lamp
    lie: { hips: [0, lie, -0.55], hipRot: [-88, 0, 0], spine: [-2, 0, 0], neck: [4, 0, 0], head: [6, 0, 0],
      R: hand([-0.23, -0.46, 0.05], [0.04, -1, 0], [0, 0, 1], [-0.7, 0, -0.5]), L: hand([0.23, -0.46, 0.05], [-0.04, -1, 0], [0, 0, 1], [0.7, 0, -0.5]), gripR: 0.25, gripL: 0.25,
      fR: { p: [-0.11, 0.1, 0.42], yaw: -8, pitch: -70 }, fL: { p: [0.11, 0.1, 0.42], yaw: 8, pitch: -70 } },
    // his hands turned over under the lamp
    palms: null,
  };
}

export function makeRecall(renderer, ui, opts = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#070504');
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.04;
  const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 90);
  const key = new THREE.DirectionalLight('#ffe0b0', 0); scene.add(key, key.target);
  if (opts.shadows !== false) { key.castShadow = true; const c = key.shadow.camera; c.left = c.bottom = -7; c.right = c.top = 7; c.near = 0.5; c.far = 40; key.shadow.mapSize.set(opts.shadow ?? 1024, opts.shadow ?? 1024); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; }
  // where to walk to: a soft ring of light on the ground
  const marker = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.42, 40), new THREE.MeshBasicMaterial({ color: '#f0c860', transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
  marker.rotation.x = -Math.PI / 2; marker.visible = false; scene.add(marker);
  const SETS = { square: buildSquare, bay: buildBay, pump: buildPumpRoom }, sets = {};
  const templates = new Map(), actors = {};
  let drilling = false, set = null, t = 0, skipping = false, nextHit = false, busy = false, ctl = null, shake = 0;
  const cam = { p: V([0, 2, 6]), a: V([0, 1, 0]), from: null, to: null, u: 1, dur: 0, drift: 0.04 };
  const pressed = new Set();
  const held = { guard: false };

  // ------------------------------------------------------------------ the clock: beats wait on it, and skipping cuts every wait short
  const timers = [];
  const wait = (s) => new Promise((res, rej) => { if (skipping) return rej(new Skip()); timers.push({ at: t + s, res, rej }); });
  const check = () => { if (skipping) throw new Skip(); };

  // ------------------------------------------------------------------ the people
  async function actor(id, keyName) {
    let a = actors[id];
    if (a && a.key === keyName) return a;
    let c;
    const tpl = templates.get(keyName);
    if (!tpl) { c = await buildCharacterAsync(BEFORE[keyName], { quality: opts.quality ?? 0.8 }, 30); templates.set(keyName, { c, used: false }); }
    if (tpl && tpl.used) c = cloneCharacter(tpl.c); else c = c || tpl.c;
    templates.get(keyName).used = true;
    scene.add(c.root);
    const an = new Animator(c, { scene }); an.rig.ground = () => 0;
    if (an.cape) an.cape.ground = () => 0;
    const P = posesFor(c);
    an.guard = P.stand; an.pose = P.stand;
    a = actors[id] = { id, key: keyName, c, an, P, pos: c.root.position, facing: 0, face: 'mask', walkTo: null, speed: 1.2, lookAt: null, lift: 0 };
    return a;
  }
  // a halberd for a Warden, in the right hand
  function halberd(a) {
    if (a.halberd || !a.c.sockets?.gripR) return;
    const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 0.7 }), st = new THREE.MeshStandardMaterial({ color: '#9ca0a6', roughness: 0.35, metalness: 0.9 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.1, 8), wood); shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.4; g.add(shaft);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.22, 0.26), st); head.position.set(0, 0.1, 1.36); g.add(head);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.3, 8), st); spike.rotation.x = Math.PI / 2; spike.position.z = 1.6; g.add(spike);
    g.traverse(o => { o.castShadow = true; }); a.c.sockets.gripR.add(g); a.halberd = g;
  }
  async function cast(list) {
    for (const k in actors) actors[k].c.root.visible = false;
    for (const [id, keyName, x, z, face, pose] of list) {
      const a = await actor(id, keyName); check();
      a.c.root.visible = true; place(id, x, z, face); a.walkTo = null; a.lookAt = null; a.an.look = null; a.an.speed = 0; a.an.walk?.set(0, 0, 0);
      a.an.override = null; a.an.guard = a.P[pose || 'stand']; a.an.prev = null; a.an.action = null; a.an.force = true; a.an.replant();
      a.c.root.position.y = 0; a.c.root.rotation.x = 0;
      if (keyName === 'warden') halberd(a);
    }
    renderer.compile(scene, camera);
  }
  function place(id, x, z, face) { const a = actors[id]; a.pos.set(x, a.pos.y, z); if (face != null) { a.facing = typeof face === 'string' ? faceTo(a, actors[face].pos) : face; a.c.root.rotation.y = a.facing; } a.an.replant(); a.an.cape?.teleport?.(); }
  const faceTo = (a, p) => Math.atan2(p.x - a.pos.x, p.z - a.pos.z);
  // a held pose: on the feet (stand, tall...) or free of the ground (kneel, lie)
  function pose(id, name, fade = 0.45) {
    const a = actors[id], P = a.P[name], free = /kneel|bowed|fold|lie/.test(name);
    a.an.prev = a.an.pose; a.an.fade = 0; a.an.fadeDur = fade;
    if (free) a.an.override = P; else { a.an.override = null; a.an.guard = P; }
    a.an.force = true; if (!free) a.an.replant();
  }
  function turn(id, to) { const a = actors[id]; a.turnTo = typeof to === 'number' ? to : faceTo(a, Array.isArray(to) ? V([to[0], 0, to[1]]) : actors[to].pos); }
  function look(id, at) {
    const a = actors[id];
    a.lookAt = at == null ? null : Array.isArray(at) ? V(at) : at;
  }
  // walk to a place; resolves on arrival
  function walk(id, x, z, speed = 1.2) {
    const a = actors[id]; a.walkTo = V([x, 0, z]); a.speed = speed;
    return new Promise((res) => { a.arrive = res; });
  }

  // ------------------------------------------------------------------ the camera
  function shot(p, at, dur = 0, drift = 0.04) {
    if (!dur) { cam.p.set(...p); cam.a.set(...at); cam.to = null; }
    else { cam.from = [cam.p.clone(), cam.a.clone()]; cam.to = [V(p), V(at)]; cam.u = 0; cam.dur = dur; }
    cam.drift = drift;
  }

  // ------------------------------------------------------------------ words on the screen
  function readTime(s) { return Math.min(9, Math.max(2.4, 1.0 + s.length * 0.052)); }
  async function line(who, text, o = {}) {
    check();
    ui.sub(who, text, o);
    if (who && actors[o.id || who.toLowerCase()]) talking = actors[o.id || who.toLowerCase()];
    nextHit = false; const t0 = t, dur = o.dur ?? readTime(text);
    await new Promise((res, rej) => { const k = () => { if (skipping) return rej(new Skip()); if ((nextHit && t - t0 > 0.3) || t - t0 > dur) return res(); requestAnimationFrame(k); }; k(); });
    nextHit = false; talking = null;
    ui.sub(null);
    await wait(0.12);
  }
  let talking = null;
  const NAMES = { kael: 'Kael', kael2: 'Kael', seren: 'Seren', mara: 'Mara', ivo: 'Ivo', tavi: 'Tavi', celestine: 'Celestine', brand: 'Brand', ilse: 'Ilse' };
  const say = (id, text, o = {}) => line(NAMES[id] || id, text, { ...o, id });
  const narr = (text, o = {}) => line(null, text, o);
  // Kael's captions, as canon sets them: capitals, the stressed part in italics
  const capt = (text, o = {}) => line(null, text, { ...o, caps: true });
  async function card(title, sub, dur = 3.2) {
    check(); ui.sub(null); ui.card(title, sub, 0); nextHit = false; const t0 = t;
    await new Promise((res, rej) => { const k = () => { if (skipping) return rej(new Skip()); if ((nextHit && t - t0 > 0.6) || t - t0 > dur) return res(); requestAnimationFrame(k); }; k(); });
    ui.hideCard(); nextHit = false; await wait(0.4);
  }
  async function choose(title, options) {
    check(); ui.sub(null);
    return new Promise((res, rej) => {
      ctl = { choice: true, rej };
      ui.choice(title, '', options.map((o, i) => ({ name: o, line: '' })), (i) => { ctl = null; res(i); }, false);
    });
  }
  const veil = (v) => ui.setVeil(v);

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
      shot([-1.9, 1.75, 4.0], [0, 1.45, 2.0], 1.6);
      await say('seren', "Don't look. It's not finished.");
      look('kael', [0.6, 1.22, 1.2]); shot([-0.9, 1.5, 3.4], [0.6, 1.2, 1.2], 1.2);
      actors.kael.face = 'smirk';
      await say('kael', "It's a sun.");
      look('kael', actors.seren.c.root.position.clone().setY(1.55)); shot([-1.6, 1.7, 3.8], [-0.1, 1.5, 2.1], 1.2);
      await say('seren', "It's THE sun. The real one. Orin says it's white-gold, and you can't look straight at it, and it never needs a valve.");
      const k = await choose('', ["I can't look straight at you either. Same problem.", 'Paint me one I can carry, then.', "One day I'll show you the real one."]);
      if (k === 0) { await say('seren', '...That was disgusting.'); await say('seren', 'Say it again.'); }
      else if (k === 1) await say('seren', 'Greedy. You always want the one you can hold.');
      else await say('seren', "Don't promise me the sky, Kael Brennick. Promise me tomorrow. Tomorrow I can use.");
      shot([-1.2, 1.5, 3.2], [-0.25, 1.15, 2.2], 1.4);
      await narr('You have been carrying it in your pocket for three weeks. A brass washer from Bank Seven, filed smooth on your lunch breaks until it shines like something that matters.');
      pose('kael', 'reach'); actors.kael.face = 'mask';
      await say('kael', "Seren Holloway. I can't give you the sky. But I can give you a perfectly balanced pressure seal.");
      await say('seren', '...That is the worst proposal in the history of Cinderwell.');
      pose('seren', 'raise');
      await say('seren', 'Aye. Obviously aye. Put it on me before I come to my senses.');
      pose('kael', 'stand'); actors.kael.face = 'smirk';
      // the crew come over
      walk('ivo', -1.6, 3.4, 1.6); walk('mara', 1.4, 3.0, 1.1); walk('c1', 2.2, 2.0, 1.2); walk('c2', -2.4, 2.2, 1.2);
      shot([-0.4, 2.4, 7.2], [-0.2, 1.3, 2.2], 3);
      await narr('Mara binds you at the Pillar, in front of the whole crew, with chalk on your hands and Ivo crying louder than anyone.');
      look('ivo', actors.kael.c.root.position.clone().setY(1.6));
      await say('ivo', "I'm not crying. The square is dusty. The square is VERY dusty.");
      shot([-1.0, 1.5, 3.3], [-0.2, 1.25, 2.3], 1.4);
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
      await say('tavi', "I'm looking at her. Somebody has to.");
      look('kael', actors.seren.c.root.position.clone().setY(1.5));
      shot([1.6, 1.9, 0.6], [3.0, 1.6, -2.2], 1.8);
      look('celestine', actors.kael.c.root.position.clone().setY(1.6));
      await say('celestine', 'Gratitude, Cinderwell, is not a feeling. It is a practice. One practises.');
      shot([2.6, 2.0, 6.0], [0, 1.3, 1.6], 2.2);
      await narr('Somewhere in the back row, someone starts to hum the shift song. Then another. Then all of Crew Three, low, through closed teeth.');
      await say('celestine', 'Silence.');
      // a Warden goes into the crew and drives the halberd's butt into Hollis
      look('wl', actors.c1.c.root.position.clone().setY(1.4));
      await walk('wl', -1.6, 1.25, 2.4); turn('wl', 'c1');
      await wait(0.2); ui.flash(); shake = 0.5; pose('c1', 'fold', 0.12); actors.c1.an.hitReact(0, 1);
      actors.kael.face = 'hurt'; await wait(0.5); actors.kael.face = 'grief';
      await narr('A Warden drives a halberd butt into Hollis the welder. He folds without a sound. The humming stops. The silence after is worse.');
      walk('wl', -0.85, -2.9, 1.0);
      // to the furnace
      walk('seren', 0, -2.9, 0.7); walk('wr', 0.85, -2.9, 0.7);
      shot([0, 1.7, 3.4], [0, 1.6, -3.6], 3);
      await wait(2.6);
      set.open(true); set.roar(1); shake = 1.0; ui.flash();
      await narr('The Wardens haul the furnace doors open. The heat hits the back row like a slap. The whole bay turns the color of a wound.');
      await narr('Her boots scrape on the grating. She is not crying. You will hate yourself, later, for being proud of that.');
      turn('seren', 'kael'); look('seren', actors.kael.c.root.position.clone().setY(1.65));
      shot([0.55, 1.6, -1.6], [0, 1.5, -2.9], 1.6);
      await say('seren', 'Hey. Hey, Kael. Look at me. Not at them. At me.');
      await say('seren', 'You were always too much for this place. Too loud, too proud, too much. Good.');
      await say('seren', 'Be too much for THEM.');
      pose('seren', 'raise');
      await narr('She lifts her hand so you can see the brass washer on her finger, catching the fire.');
      pose('seren', 'stand');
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
      await walk('seren', 0, -5.3, 0.5); actors.seren.c.root.visible = false;
      set.open(false); await wait(0.9); shake = 1.4; set.roar(1.5); ui.flash();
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
      await useSet('pump'); set.clear(false);
      key.color.set('#b8c0d8'); key.intensity = 0.25; key.position.set(-3, 6, 4); key.target.position.set(0, 0, 0);
      await cast([['kael', 'kael', -0.9, 1.9, Math.PI * 0.85], ['ilse', 'ilse', 1.0, -0.4, -1.1, 'clasp']]);
      actors.kael.face = 'mask';
      look('ilse', actors.kael.c.root.position.clone().setY(1.6)); look('kael', [0, 0.85, 0]);
      shot([3.2, 2.1, 3.4], [0, 1.0, 0]);
      await card('HALF A YEAR AFTER THE FURNACE', 'Pump Room Seven. Under Tier Six.', 3.6);
      veil(false); shot([2.8, 1.9, 3.0], [0, 1.0, 0], 6);
      await capt('HALF A YEAR AFTER THE FURNACE. PUMP ROOM SEVEN, UNDER TIER SIX. SEALED BY THE COUNT FOR THIRTY YEARS.');
      await capt('SHE HAD CARRIED IT DOWN A PIECE AT A TIME. A TABLE. A LAMP. *EVERYTHING THEY USE ON THEIR OWN CHILDREN AT TWELVE.*');
      shot([1.5, 1.2, 0.5], [1.0, 0.84, -0.3], 1.6);
      await capt('GOLD WIRE, FINER THAN PACKING THREAD. *THAT SPOOL WOULD BUY TIER SIX ITS AIR FOR A YEAR.* SHE HAD STOLEN IT FOR MY SHINS.');
      // on the table
      veil(true); await wait(0.7);
      place('kael', 0, 0.62, 0); actors.kael.c.root.position.y = 0.8; pose('kael', 'lie', 0.01); look('kael', [0, 2.05, 0.3]);
      place('ilse', 0.75, 0.1, -Math.PI / 2); pose('ilse', 'clasp', 0.01); look('ilse', [0, 0.95, -0.4]);
      shot([1.7, 1.9, 1.7], [0, 0.95, -0.1]); veil(false); await wait(0.6);
      await capt('THE STRAPS ARE NOT FOR THE PAIN.');
      await capt('"THEY ARE FOR THE GROWING. A BONE THAT IS BEING LENGTHENED WILL TRY TO GO BACK TO WHAT IT WAS. *SO WILL YOU.*"');
      shot([0.95, 2.25, 1.3], [0, 0.95, 0.05], 1.8); actors.kael.face = 'hurt';
      await capt('FIRST THE BONES.');
      await capt('A CHILD\'S BONES ARE SOFT AND TAKE THE WIRE. MINE HAD TO BE OPENED. *I COUNTED THE PLACES. OF COURSE I COUNTED.*');
      await capt('A FINGER\'S WIDTH A DAY. THE WIRE DOES NOT STRETCH THE BONE. *IT GIVES THE BONE SOMETHING TO CLIMB.*');
      await capt('THERE WERE MORE THAN ELEVEN, AND I HAD TO START AGAIN. *THAT WAS THE FIRST MONTH.*');
      actors.kael.face = 'strain'; shot([1.2, 1.4, -0.9], [0, 1.0, -0.5], 1.6);
      await capt('THEN THE THROAT.');
      await capt('TWENTY YEARS OF FURNACE AIR COMES OUT OF IT IN BLACK THREAD.');
      await capt('I HAD NOT KNOWN THAT WAS WHY EVERYBODY ON MY TIER SOUNDED ALIKE. *I HAD THOUGHT IT WAS ONLY HOW PEOPLE SOUND.*');
      actors.kael.face = 'mask'; shot([0.9, 1.35, 0.9], [-0.2, 0.92, 0.3], 1.4);
      await capt('THEN SHE TURNED MY HANDS OVER UNDER THE LAMP.');
      await capt('"AN HEIR HAS NO BURNS ON HIS PALMS. HE HAS NEVER HELD ANYTHING HOT."');
      actors.kael.face = 'fury';
      await capt('*NO.* "THEY WILL SEE THEM."');
      await capt('"THEN THEY\'LL SEE THEM. THOSE ARE BANK SEVEN. THOSE ARE THE NIGHT I KEPT FORTY BEDS BREATHING. *TAKE THE REST. NOT THOSE.*"');
      actors.kael.face = 'shut'; shot([0.55, 1.55, -1.2], [0, 1.0, -0.55], 1.6);
      await capt('LAST, THE EYES. IT IS THE ONLY PART DONE AWAKE.');
      await capt('GOLD LEAF, LAID BEHIND THE LENS, SO THE SUN CANNOT BURN WHAT IT WAS NEVER MEANT TO REACH.');
      set.lamp.intensity = 4; await wait(0.2);
      await capt('THEN A MONTH UNDER WRAPPINGS WITH THE LAMP OUT, GROWING. *I WAS NOT IN THAT ROOM FOR MOST OF IT.*');
      // the wrappings off: Gilded
      veil(true); await wait(0.8);
      await cast([['kael2', 'kaelDrill', 0, 1.2, -0.95], ['ilse', 'ilse', 0.55, 1.9, 'kael2', 'reach']]);
      gear('kael2', false, false);
      actors.kael2.face = 'mask'; look('kael2', [0.4, 1.66, 1.75]); look('ilse', actors.kael2.c.root.position.clone().setY(1.7));
      shot([-1.5, 1.72, 2.3], [0.1, 1.62, 1.3]); veil(false); ui.flash();
      await capt('WHEN THE WRAPPINGS CAME OFF SHE WAS HOLDING A BARE LAMP A HAND FROM MY FACE.');
      await capt('IT DID NOT HURT. NOTHING BRIGHT HAS HURT SINCE. *I HAVE NEVER FORGIVEN HOW EASY THAT WAS TO GIVE US.*');
      shot([3.8, 1.3, 4.2], [0.2, 1.2, 1.0], 2.2); look('kael2', null);
      await capt('NINE MONTHS. FIFTEEN MONTHS AFTER THE FURNACE, I STOOD UP.');
      await capt('THE FLOOR WAS FURTHER AWAY THAN I HAD LEFT IT. THE WIRE HAD TAKEN YEARS OFF ME, THE WAY IT KEEPS THEM YOUNG. *MY OWN BOOTS WERE UNDER THE COT. THEY WOULD NEVER FIT AGAIN.*', { dur: 8 });
    },

    // NO GLOVES: Brand, in a sealed pump room. The second year, and the Turn.
    async nogloves() {
      await useSet('pump'); set.clear(true);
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
      gear('kael2', false, false); shot([0.0, 1.35, 2.3], [-0.2, 1.05, 1.3], 1.0);
      await wait(1.2);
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
      await say('brand', 'I hit a welder from behind once, for humming. He did not turn round. He finished the bar he was on. I have thought about that bar every day since.');
      await say('brand', 'When you get up there, boy, do not let them teach you it was ever a fair fight. It was never a fight. That is what the halberds are for.', { dur: 7 });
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
        await wait(0.18);
        // be standing behind him when it lands
        const bx = B.pos.x - Math.sin(B.facing) * 0.95, bz = B.pos.z - Math.cos(B.facing) * 0.95;
        K.pos.set(bx, 0, bz); K.facing = Math.atan2(B.pos.x - bx, B.pos.z - bz); K.c.root.rotation.y = K.facing; K.an.replant();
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

  async function useSet(name) {
    for (const k in sets) sets[k].group.visible = false;
    if (!sets[name]) { sets[name] = SETS[name](); scene.add(sets[name].group); }
    set = sets[name]; set.group.visible = true; set.reset?.();
    scene.fog = name === 'square' ? new THREE.Fog('#0a0810', 16, 40) : name === 'bay' ? new THREE.Fog('#0c0606', 12, 30) : new THREE.Fog('#060506', 8, 18);
    await wait(0);
  }

  // the player walks Kael to a place (camera-relative), with a note of where to go
  async function control(id, to, r, tip) {
    const a = actors[id]; ctl = { walk: a, to: V([to[0], 0, to[1]]), r }; a.face = 'mask';
    marker.position.set(to[0], 0.02, to[1]); marker.visible = true;
    ui.sub(null, `${tip}`, { hint: true, stay: true, walk: true });
    await new Promise((res, rej) => { ctl.res = res; ctl.rej = rej; });
    ui.sub(null); ctl = null; marker.visible = false; a.walkVel = null; a.an.speed = 0; a.an.walk?.set(0, 0, 0);
  }

  const R = {
    scene, camera,
    get busy() { return busy; },
    // dev: where the walk is, for headless checks
    dbg() { return ctl?.walk ? { p: [ctl.walk.pos.x, ctl.walk.pos.z], to: [ctl.to.x, ctl.to.z] } : null; },
    // play one memory; resolves true when it ran to the end, false if it was left early
    async play(id) {
      busy = true; skipping = false; nextHit = false; pressed.clear(); ui.grade('before');
      const m = BEFORE_MEMORIES.find(q => q.id === id); ui.recallBar(m?.name, m?.when);
      let done = true;
      try { await S[id](); } catch (e) { done = false; if (!(e instanceof Skip)) console.error(e); }
      ui.sub(null); ui.recallBar(null); ui.hideCard(); if (ui.choiceCb) { ui.choiceCb = null; ui.choiceEl.classList.remove('show'); }
      for (const k in sets) sets[k].reset?.();
      drilling = false; busy = false; skipping = false;
      return done;
    },
    // a tap on the screen: the next line; in the pit, the Turn
    tap() { nextHit = true; if (drilling) pressed.add('guard'); },
    skip() { if (!busy) return; skipping = true; for (const x of timers.splice(0)) x.rej(new Skip()); if (ctl?.rej) ctl.rej(new Skip()); for (const k in actors) { const a = actors[k]; a.walkTo = null; a.arrive?.(); a.arrive = null; } },
    // input from the loop: next line, a choice, the walk, the drill
    input(p, inp) {
      for (const k of p) pressed.add(k);
      if (p.has('confirm') || p.has('strike') || p.has('jump')) nextHit = true;
      if (ctl?.walk) {
        const m = inp.move, a = ctl.walk, len = Math.min(1, Math.hypot(m.x, m.y));
        // camera-relative: forward is away from the camera
        const f = new THREE.Vector3().subVectors(cam.a, cam.p).setY(0).normalize(), s = new THREE.Vector3(-f.z, 0, f.x);
        const v = f.multiplyScalar(-m.y).add(s.multiplyScalar(m.x)); if (v.lengthSq() > 1) v.normalize();
        a.walkVel = v.multiplyScalar(1.5 * Math.max(len, 0));
        if (a.pos.distanceTo(ctl.to) < ctl.r) ctl.res();
      }
      if (ui.choiceCb && Math.abs(inp.move.x) > 0.5) { if (!this.navHeld) { this.navHeld = true; ui.choiceSel(ui.choiceI < 0 ? 0 : ui.choiceI + (inp.move.x > 0 ? 1 : -1)); } } else this.navHeld = false;
      if (ui.choiceCb && (p.has('confirm') || p.has('dodge')) && ui.choiceI >= 0) ui.choicePick(ui.choiceI);
    },
    update(dt) {
      t += dt;
      for (let i = timers.length - 1; i >= 0; i--) if (t >= timers[i].at) { const x = timers[i]; timers.splice(i, 1); x.res(); }
      set?.update(dt); if (marker.visible) marker.material.opacity = 0.45 + Math.sin(t * 4) * 0.25;
      for (const k in actors) {
        const a = actors[k]; if (!a.c.root.visible) continue;
        let vx = 0, vz = 0;
        if (a.walkTo) {
          const d = a.walkTo.clone().sub(a.pos).setY(0), l = d.length();
          if (l < 0.06) { a.walkTo = null; a.arrive?.(); a.arrive = null; }
          else { const sp = Math.min(a.speed, l * 3 + 0.2); vx = d.x / l * sp; vz = d.z / l * sp; }
        } else if (ctl?.walk === a && a.walkVel) { vx = a.walkVel.x; vz = a.walkVel.z; }
        if (vx || vz) { a.pos.x += vx * dt; a.pos.z += vz * dt; a.turnTo = Math.atan2(vx, vz); }
        a.an.walk = a.an.walk || new THREE.Vector3(); a.an.walk.set(vx, 0, vz); a.an.speed = Math.hypot(vx, vz);
        if (a.turnTo != null) { let d = a.turnTo - a.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); a.facing += d * Math.min(1, dt * 7); a.c.root.rotation.y = a.facing; if (Math.abs(d) < 0.01) a.turnTo = null; }
        a.an.look = a.lookAt || (talking && talking !== a && talking.c.root.visible ? talking.c.root.position.clone().setY(talking.c.root.position.y + talking.c.def.height * 0.93) : null);
        a.an.update(dt);
        a.c.expr?.update(dt, a.face);
      }
      // camera: eased moves between shots, a slow drift, a shake that dies away
      if (cam.to) { cam.u = Math.min(1, cam.u + dt / cam.dur); const e = ease(cam.u); cam.p.lerpVectors(cam.from[0], cam.to[0], e); cam.a.lerpVectors(cam.from[1], cam.to[1], e); if (cam.u >= 1) cam.to = null; }
      camera.position.copy(cam.p); camera.position.x += Math.sin(t * 0.23) * cam.drift; camera.position.y += Math.sin(t * 0.31) * cam.drift * 0.4;
      shake = Math.max(0, shake - dt * 1.6);
      if (shake > 0) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * shake * 0.06, (Math.random() - 0.5) * shake * 0.06, 0));
      camera.lookAt(cam.a);
    },
    resize() { camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth / innerHeight < 1 ? 52 : 36; camera.updateProjectionMatrix(); },
  };
  R.resize();
  return R;
}
