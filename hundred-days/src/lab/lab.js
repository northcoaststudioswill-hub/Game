/**
 * THE LAST HUNDRED DAYS — Character Laboratory.
 *
 * Permanent development tool to construct, inspect, animate and validate
 * citizens: 360° inspection, lighting rigs, body/face/finish/outfit editing,
 * skeleton + collision proxy views, clip playback with scrubbing and frame
 * stepping, transition and extreme-pose testing, furniture / stairs / duet
 * interaction sets, automated penetration validation, a crowd stress test,
 * and DNA export/import.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Character } from '../character/character.js';
import { PRESETS, BODY_RANGES, FACE_RANGES, PERSONA_RANGES, CONDITION_RANGES, METALS, HAIR_STYLES, BEARD_STYLES, HAIR_FINISH, MARKS, EARS, PAINT_STYLES, REPAIR_STYLES, GARMENTS, ARCHETYPES, randomCitizen, cloneDNA, sanitizeDNA } from '../character/dna.js';
import { EXPRESSIONS } from '../character/face.js';
import { quality } from '../character/materials.js';
import { Animator } from '../animation/animator.js';
import { CLIPS, CLIP_GROUPS } from '../animation/clips.js';
import { findContacts, updateProxies, segSeg, rotateWorld } from '../physics/capsules.js';
import { SETS, LIGHTING, Lighting } from './environments.js';
import { PropRig } from './props.js';
import { validateCharacter, THRESH } from './validator.js';

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
};

const isMobile = matchMedia('(max-width: 760px)').matches || /iPhone|iPad|Android/.test(navigator.userAgent);

/* ------------------------------------------------------------------------ */
/* Scene                                                                    */
/* ------------------------------------------------------------------------ */

const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
if (isMobile) quality.level = 'low';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.03, 120);
camera.position.set(1.4, 1.45, 3.6);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.0, 0);
controls.enableDamping = true;
controls.minDistance = 0.25;
controls.maxDistance = 25;
controls.maxPolarAngle = Math.PI * 0.92;
const lighting = new Lighting(renderer, scene);
if (isMobile) lighting.shadowSize = 1024;

const S = {
  setName: 'stage', set: null, light: 'atelier',
  A: null, B: null, crowd: [],
  playing: true, speed: 1, fade: 0.3, clip: 'idle', overlay: '', follow: true, autoRotate: false,
  showSkeleton: false, showProxies: false, xray: false, lookAtCamera: true,
  transition: null, duet: null, validation: null,
  presetKey: 'ilse', frame: 0, lastT: performance.now(), fps: 60, animMs: 0,
};
window.__lab = S;

function resize() {
  const r = canvas.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / Math.max(1, r.height);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas);

/* ------------------------------------------------------------------------ */
/* Actors                                                                   */
/* ------------------------------------------------------------------------ */

class Actor {
  constructor(dna, opts = {}) {
    this.char = new Character(dna, opts);
    this.anim = new Animator(this.char);
    this.props = new PropRig(this.char);
    scene.add(this.char.group);
  }
  rebuild(dna) {
    const pos = this.char.group.position.clone(), rot = this.char.group.rotation.y;
    const st = this.anim.base ? { name: this.anim.base.name, t: this.anim.base.t } : null;
    this.props.clear();
    this.char.build(dna);
    this.anim = new Animator(this.char, { env: this.anim.env });
    this.props = new PropRig(this.char);
    this.char.group.position.copy(pos); this.char.group.rotation.y = rot;
    if (st) { this.anim.play(st.name, { fade: 0 }); this.anim.base.t = st.t; }
    applyAnimFlags(this);
  }
  dispose() { this.props.clear(); this.char.dispose(); scene.remove(this.char.group); }
}

function applyAnimFlags(a) {
  const f = S.flags || {};
  a.anim.overlap = f.overlap ?? true;
  a.anim.correct = f.correct ?? true;
  a.anim.ik = f.ik ?? true;
  a.anim.secondaryOn = f.secondary ?? true;
  a.anim.faceOverride = S.face || null;
  if (a.char.pushout) a.char.pushout.enabled = f.pushout ?? true;
}

function envFor(actor, station) {
  const set = S.set;
  return {
    ground: set.ground,
    seatY: station?.seatY ?? 0.46,
    surfaceY: station?.surfaceY ?? (set.ground(actor.char.group.position.x, actor.char.group.position.z).y),
    targets: { ...(set.targets ? set.targets() : {}), ...(actor.extraTargets || {}) },
  };
}

function place(actor, station) {
  actor.char.group.position.copy(station.pos);
  actor.char.group.rotation.y = station.yaw;
  actor.station = station;
  actor.anim.env = envFor(actor, station);
  actor.anim.skirt.reset();
}

const STATION_FOR = { sit: 'chair', sitDown: 'chair', standUp: 'chair', recharge: 'chair', sleep: 'bed', work: 'table', openDoor: 'door' };

/* stool shown on the stage for seated clips */
const stool = new THREE.Group();
{
  const m = new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 0.6 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 24), m); top.position.y = 0.44;
  const cush = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.03, 24), new THREE.MeshStandardMaterial({ color: '#6b1f2a', roughness: 0.8 })); cush.position.y = 0.475;
  stool.add(top, cush);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8), m); const a = (i / 3) * Math.PI * 2; l.position.set(Math.sin(a) * 0.14, 0.22, Math.cos(a) * 0.14); stool.add(l); }
  stool.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  stool.visible = false;
  scene.add(stool);
}

function setStageFor(clip) {
  const a = S.A;
  const set = S.set;
  let st = set.stations.center;
  stool.visible = false;
  if (S.setName === 'room') st = set.stations[STATION_FOR[clip]] || set.stations.center;
  if (S.setName === 'stage' && ['sit', 'sitDown', 'standUp', 'recharge'].includes(clip)) {
    stool.visible = true; stool.position.set(0, 0, -0.02);
    st = { ...set.stations.center, seatY: 0.49 };
  }
  if (S.setName !== 'stairs' && S.setName !== 'duet' && S.setName !== 'plaza') place(a, st);
}

function playClip(name, opts = {}) {
  const a = S.A;
  if (!a) return;
  S.clip = name;
  S.transition = opts.keepTransition ? S.transition : null;
  setStageFor(name);
  if (S.setName === 'room' && S.set.door) S.set.door.open = 0;
  a.anim.play(name, { fade: opts.fade ?? S.fade });
  if (S.setName === 'stairs') { a.anim.moveRoot = !!CLIPS[name].gait; }
  updateTimelineRange();
  highlightClip();
}

/* ------------------------------------------------------------------------ */
/* Sets                                                                     */
/* ------------------------------------------------------------------------ */

function loadSet(name) {
  if (S.set) scene.remove(S.set.group);
  S.setName = name;
  S.set = SETS[name]();
  scene.add(S.set.group);
  for (const c of S.crowd) c.dispose();
  S.crowd = [];
  if (S.B && name !== 'duet') { S.B.dispose(); S.B = null; }
  S.duet = null;
  const a = S.A;
  a.anim.moveRoot = false;
  if (name === 'duet') {
    if (!S.B) S.B = new Actor(PRESETS[S.presetKey === 'casimir' ? 'brann' : 'casimir']);
    applyAnimFlags(S.B);
    place(a, S.set.stations.a); place(S.B, S.set.stations.b);
    a.anim.play('idle', { fade: 0 }); S.B.anim.play('idle', { fade: 0 });
  } else if (name === 'plaza') {
    place(a, S.set.stations.center);
    spawnCrowd(S.crowdN || (isMobile ? 10 : 24));
  } else if (name === 'stairs') {
    place(a, S.set.stations.center);
    playClip('walk', { fade: 0 });
  } else {
    playClip(S.clip, { fade: 0 });
  }
  lighting.apply(S.light, S.set.focus);
  buildSceneExtras();
}

/**
 * Crowd citizen with two levels of detail. The far LOD (one merged draw, 40% tessellation)
 * is built up front; the hero-quality version is built the first time the citizen comes
 * within NEAR_IN of the camera and kept. Swaps carry the clip and its time across, and use
 * hysteresis (NEAR_IN < NEAR_OUT) so a citizen on the boundary does not flicker.
 */
const NEAR_IN = 6, NEAR_OUT = 8;
class CrowdMember {
  constructor(dna) {
    this.dna = dna;
    this.far = new Actor(dna, { lod: 1 });
    this.near = null;
    this.cur = this.far;
    this.lodTimer = 0;
  }
  get anim() { return this.cur.anim; }
  get char() { return this.cur.char; }
  setNear(on) {
    if (on === (this.cur === this.near)) return;
    if (on && !this.near) { this.near = new Actor(this.dna); this.near.anim.env = this.far.anim.env; applyAnimFlags(this.near); }
    const from = this.cur, to = on ? this.near : this.far;
    to.anim.play(from.anim.base.name, { fade: 0, from: from.anim.base.t });
    to.char.group.position.copy(from.char.group.position);
    to.char.group.rotation.y = from.char.group.rotation.y;
    from.char.group.visible = false; to.char.group.visible = true;
    this.cur = to;
    to.anim.update(0);
  }
  dispose() { this.far.dispose(); this.near?.dispose(); }
}

function spawnCrowd(n) {
  for (const c of S.crowd) c.dispose();
  S.crowd = [];
  for (let i = 0; i < n; i++) {
    const dna = randomCitizen(1000 + i * 7919, ARCHETYPES[i % ARCHETYPES.length]);
    const ac = new CrowdMember(dna);
    ac.radius = 4.2 + (i % 6) * 1.7 + Math.random() * 0.5;
    ac.angle = (i / n) * Math.PI * 2 * 3.7;
    ac.dir = i % 2 ? 1 : -1;
    ac.walking = i % 5 !== 0;
    ac.anim.env = { ground: S.set.ground, seatY: 0.46, surfaceY: 0, targets: {} };
    ac.anim.play(ac.walking ? 'walk' : 'idle', { fade: 0, from: Math.random() * 2 });
    S.crowd.push(ac);
  }
}

function updateCrowd(dt) {
  const camPos = camera.position;
  let full = 0, mid = 0, far = 0, nearMeshes = 0;
  for (const ac of S.crowd) {
    const g = ac.char.group;
    if (ac.walking) {
      const speed = ac.anim.strideLength('walk') / ac.anim.clipDur(CLIPS.walk);
      ac.angle += (ac.dir * speed * dt) / ac.radius;
      g.position.set(Math.cos(ac.angle) * ac.radius, 0, Math.sin(ac.angle) * ac.radius);
      g.rotation.y = -ac.angle + (ac.dir > 0 ? 0 : Math.PI);
    } else {
      g.position.set(Math.cos(ac.angle) * ac.radius, 0, Math.sin(ac.angle) * ac.radius);
      g.rotation.y = -ac.angle - Math.PI / 2;
    }
    const d = g.position.distanceTo(camPos);
    // mesh LOD with hysteresis
    ac.setNear(ac.cur === ac.near ? d < NEAR_OUT : d < NEAR_IN);
    if (ac.cur === ac.near) nearMeshes++;
    // animation LOD: full rate + corrections near, reduced rate and features far away
    const interval = d < 6 ? 0 : d < 14 ? 1 / 20 : 1 / 8;
    ac.anim.correct = d < 6 && (S.flags?.correct ?? true);
    ac.anim.ik = d < 10;
    ac.anim.secondaryOn = d < 10;
    ac.lodTimer += dt;
    if (ac.lodTimer >= interval) { ac.anim.update(ac.lodTimer); ac.lodTimer = 0; if (d < 6) full++; else if (d < 14) mid++; else far++; }
  }
  S.crowdStats = { full, mid, far, nearMeshes };
}

/* ------------------------------------------------------------------------ */
/* Duet interactions                                                        */
/* ------------------------------------------------------------------------ */

const DUETS = {
  greeting: { label: 'Greeting: wave, answered with a bow', a: ['wave'], b: ['bow'], delayB: 0.6, dist: 1.3 },
  embrace: { label: 'Embrace', a: ['embrace'], b: ['embrace'], delayB: 0.1, dist: 0.62 },
  exchange: { label: 'Exchange a parcel', a: ['exchange'], b: ['listen'], delayB: 0, dist: 0.95 },
  push: { label: 'Push, partner stumbles', a: ['push'], b: ['injured'], delayB: 0.42, dist: 0.78 },
  strike: { label: 'Strike, partner blocks', a: ['strike'], b: ['block'], delayB: 0.18, dist: 0.92 },
  argue: { label: 'Argument (talk over listen)', a: ['argue'], b: ['listen'], delayB: 0, dist: 1.2 },
  whisper: { label: 'Whisper a secret', a: ['whisper'], b: ['listen'], delayB: 0, dist: 0.7 },
};

function startDuet(key) {
  const d = DUETS[key];
  if (!d || !S.B) return;
  S.duet = { key, t: 0, d, bStarted: false };
  const half = d.dist / 2;
  place(S.A, { pos: new THREE.Vector3(0, 0, half), yaw: Math.PI });
  place(S.B, { pos: new THREE.Vector3(0, 0, -half), yaw: 0 });
  S.A.anim.play(d.a[0], { fade: 0.25 });
  S.B.anim.play('idle', { fade: 0.25 });
  S.clip = d.a[0];
  updateTimelineRange();
}

function updateDuet(dt) {
  const D = S.duet;
  if (!D) return;
  D.t += dt * S.speed;
  if (!D.bStarted && D.t >= D.d.delayB) { S.B.anim.play(D.d.b[0], { fade: 0.15 }); D.bStarted = true; }
  // exchange: both hands meet between the partners at waist height
  const mid = S.A.char.group.position.clone().lerp(S.B.char.group.position, 0.5);
  mid.y = S.A.char.M.H * 0.58;
  S.A.anim.env.targets.partner = mid;
  S.B.anim.env.targets.partner = mid;
  const durA = S.A.anim.clipDur(CLIPS[D.d.a[0]]);
  if (D.t > durA + 1.2) startDuet(D.key); // loop the scene
}

/** Character-to-character separation: bodies never overlap; arms yield around the partner. */
function separate(a, b) {
  if (!a || !b) return;
  updateProxies(a.char); updateProxies(b.char);
  const c1 = new THREE.Vector3(), c2 = new THREE.Vector3();
  const torsoA = a.char.proxies.filter((p) => p.group === 'torso' || p.group === 'head');
  const torsoB = b.char.proxies.filter((p) => p.group === 'torso' || p.group === 'head');
  // root push-apart on torso overlap
  let worst = 0, dir = new THREE.Vector3();
  for (const p of torsoA) for (const q of torsoB) {
    const rr = p.r + p.cloth + q.r + q.cloth;
    const d2 = segSeg(p.wa, p.wb, q.wa, q.wb, c1, c2);
    if (d2 < rr * rr) { const d = Math.sqrt(d2); if (rr - d > worst) { worst = rr - d; dir.subVectors(c1, c2).setY(0).normalize(); } }
  }
  if (worst > 0 && dir.lengthSq() > 0) {
    a.char.group.position.addScaledVector(dir, worst * 0.5);
    b.char.group.position.addScaledVector(dir, -worst * 0.5);
  }
  // arms of each against the other's torso: rotate the shoulder away
  for (const [x, y] of [[a, b], [b, a]]) {
    const torsoY = y.char.proxies.filter((p) => p.group === 'torso' || p.group === 'head');
    for (const p of x.char.proxies) {
      if (!p.group.startsWith('arm')) continue;
      for (const q of torsoY) {
        const rr = p.r + p.cloth + q.r + q.cloth;
        const d2 = segSeg(p.wa, p.wb, q.wa, q.wb, c1, c2);
        if (d2 >= rr * rr) continue;
        const d = Math.sqrt(d2), depth = rr - d;
        const sh = x.char.rig.bones[p.name.includes('_L') ? 'upperArm_L' : 'upperArm_R'];
        const jp = sh.getWorldPosition(new THREE.Vector3());
        const lever = c1.clone().sub(jp);
        const push = c1.clone().sub(c2).normalize();
        const axis = new THREE.Vector3().crossVectors(lever, push);
        if (axis.lengthSq() < 1e-10) continue;
        rotateWorld(sh, new THREE.Quaternion().setFromAxisAngle(axis.normalize(), Math.min(0.3, (depth + 0.003) / lever.length())));
        sh.updateMatrixWorld(true);
        updateProxies(x.char);
      }
    }
  }
}

/* ------------------------------------------------------------------------ */
/* Debug visualisation                                                      */
/* ------------------------------------------------------------------------ */

let skelHelper = null;
const proxyMeshes = [];
const proxyMat = new THREE.MeshBasicMaterial({ color: '#58c4a8', wireframe: true, transparent: true, opacity: 0.55, depthTest: false });
const proxyHot = new THREE.MeshBasicMaterial({ color: '#ff4a3a', wireframe: true, transparent: true, opacity: 0.9, depthTest: false });
function buildSceneExtras() {
  if (skelHelper) { scene.remove(skelHelper); skelHelper = null; }
  for (const m of proxyMeshes) { scene.remove(m); m.geometry.dispose(); }
  proxyMeshes.length = 0;
  const ch = S.A.char;
  if (S.showSkeleton) { skelHelper = new THREE.SkeletonHelper(ch.group); skelHelper.material.depthTest = false; skelHelper.renderOrder = 10; scene.add(skelHelper); }
  if (S.showProxies) {
    for (const p of ch.proxies) {
      const len = p.a.distanceTo(p.b);
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(p.r + p.cloth, len, 3, 10), proxyMat);
      m.userData.p = p; m.renderOrder = 11;
      scene.add(m); proxyMeshes.push(m);
    }
  }
}
/** X-ray: rebuild without garments so the hidden body parts come back (the build removes covered parts). */
function setXray(on) {
  S.xray = on;
  S.A.rebuild(on ? { ...S.dna, outfit: [] } : S.dna);
  buildSceneExtras();
}
function updateProxyMeshes() {
  if (!proxyMeshes.length) return;
  updateProxies(S.A.char);
  const hot = new Set();
  for (const c of findContacts(S.A.char, { withCloth: true, tolerance: THRESH.warn })) { hot.add(c.a); hot.add(c.b); }
  const up = new THREE.Vector3(0, 1, 0);
  for (const m of proxyMeshes) {
    const p = m.userData.p;
    m.position.copy(p.wa).add(p.wb).multiplyScalar(0.5);
    const dir = p.wb.clone().sub(p.wa).normalize();
    m.quaternion.setFromUnitVectors(up, dir);
    m.material = hot.has(p) ? proxyHot : proxyMat;
  }
}

/* ------------------------------------------------------------------------ */
/* Main loop                                                                */
/* ------------------------------------------------------------------------ */

function tick() {
  const now = performance.now();
  const rawDt = Math.min(0.05, (now - S.lastT) / 1000);
  S.lastT = now;
  S.fps = S.fps * 0.95 + (1 / Math.max(1e-3, rawDt)) * 0.05;
  const dt = S.playing ? rawDt : 0;
  const t0 = performance.now();
  const a = S.A;
  if (a) {
    a.anim.look.target = S.lookAtCamera ? camera.position : null;
    a.anim.look.weight = S.lookAtCamera ? 1 : 0;
    if (S.transition && S.playing) runTransition(dt);
    if (S.playing) a.anim.update(dt);
    else if (S.stepPending) { a.anim.update(S.stepPending); S.stepPending = 0; }
    a.props.sync(a.anim.props);
    // stairs: root follows the ground and loops the course
    if (S.setName === 'stairs') {
      const g = a.char.group, P = S.set.path;
      if (g.position.z > P.z1) { g.position.z = P.z0; a.anim.skirt.reset(); a.anim.shift = 0; }
      const gy = S.set.ground(g.position.x, g.position.z).y;
      g.position.y += (gy - g.position.y) * Math.min(1, dt * 6);
      a.anim.env.surfaceY = 0;
    }
    // door follows the hand push
    if (S.setName === 'room' && S.clip === 'openDoor' && S.set.door) {
      const t = a.anim.base.t;
      S.set.door.open = Math.min(1, Math.max(0, (t - 1.15) / 0.7));
      S.set.door.hinge.rotation.y = -S.set.door.open * 1.1;
    }
  }
  if (S.B) {
    S.B.anim.look.target = a.char.bone('head').getWorldPosition(new THREE.Vector3());
    S.B.anim.look.weight = 1;
    a.anim.look.target = S.lookAtCamera && !S.duet ? camera.position : S.B.char.bone('head').getWorldPosition(new THREE.Vector3());
    updateDuet(dt);
    if (S.playing) S.B.anim.update(dt);
    S.B.props.sync(S.B.anim.props);
    separate(S.A, S.B);
    for (const x of [S.A, S.B]) { x.char.group.updateMatrixWorld(true); updateProxies(x.char); x.char.pushout.update(); }
  }
  if (S.crowd.length) updateCrowd(dt);
  S.animMs = S.animMs * 0.9 + (performance.now() - t0) * 0.1;
  lighting.update(rawDt);
  // camera follow
  if (S.follow && a) {
    const focus = a.char.bone('hips').getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, a.char.M.H * -0.02, 0));
    if (S.camMode === 'face') focus.copy(a.char.bone('head').getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0, a.char.M.headH * 0.3, 0));
    if (S.camMode === 'hands') focus.copy(a.char.bone('hand_R').getWorldPosition(new THREE.Vector3()));
    if (S.camMode === 'feet') focus.copy(a.char.bone('foot_L').getWorldPosition(new THREE.Vector3()));
    const delta = focus.sub(controls.target).multiplyScalar(Math.min(1, rawDt * 4));
    controls.target.add(delta);
    camera.position.add(delta);
  }
  controls.autoRotate = S.autoRotate;
  controls.update();
  if (skelHelper) skelHelper.updateMatrixWorld(true);
  updateProxyMeshes();
  renderer.render(scene, camera);
  if (++S.frame % 10 === 0) updateHud();
  updateTimeline();
  requestAnimationFrame(tick);
}

/* ------------------------------------------------------------------------ */
/* Transition and extreme-pose tests                                        */
/* ------------------------------------------------------------------------ */

function runTransition(dt) {
  const T = S.transition;
  T.t += dt * S.speed;
  const hold = T.hold;
  if (T.t > hold) {
    T.t = 0; T.phase = 1 - T.phase;
    const next = T.phase ? T.b : T.a;
    S.A.anim.play(next, { fade: T.fade });
    S.clip = next;
    T.cycles++;
  }
  const worst = S.A.anim.stats.worst;
  const raw = findContacts(S.A.char, { withCloth: true, tolerance: 0 }).reduce((m, c) => Math.max(m, c.depth), 0);
  T.worst = Math.max(T.worst, raw);
  T.corrected = Math.max(T.corrected, worst);
}

function extremePose() {
  const L = S.A.char.rig.limits;
  const r = Math.random;
  const pick = (lim) => (r() < 0.5 ? lim[0] : lim[1]) * (0.75 + 0.25 * r());
  const man = {};
  for (const j of ['upperArm_L', 'upperArm_R', 'foreArm_L', 'foreArm_R', 'thigh_L', 'thigh_R', 'shin_L', 'shin_R', 'spine1', 'spine2', 'neck', 'head', 'hand_L', 'hand_R']) {
    const l = L[j];
    const R2D = 180 / Math.PI;
    man[j] = [pick(l.x) * R2D, (r() - 0.5) * (l.y[1] - l.y[0]) * R2D * 0.6, pick(l.z) * R2D * (j.startsWith('spine') ? 0.5 : 1)];
  }
  S.A.anim.manual = man;
  S.playing = false;
  S.A.anim.update(0);
  syncPlayButton();
  status(`Extreme pose applied (joint limits clamp, corrections ${S.A.anim.correct ? 'on' : 'off'}). Worst remaining contact: ${(S.A.anim.stats.worst * 1000).toFixed(1)} mm corrected.`);
}

/* ------------------------------------------------------------------------ */
/* UI                                                                       */
/* ------------------------------------------------------------------------ */

function status(msg) { $('#status').textContent = msg; }

function updateHud() {
  const info = renderer.info;
  const st = S.A?.char.stats;
  const cs = S.crowdStats;
  $('#hud').textContent = `${S.fps.toFixed(0)} fps · ${info.render.calls} draws · ${(info.render.triangles / 1000).toFixed(0)}k tris · anim ${S.animMs.toFixed(2)} ms` +
    (st ? ` · build ${st.buildMs.toFixed(0)} ms` : '') + (S.crowd.length && cs ? ` · crowd ${S.crowd.length}: ${cs.nearMeshes} hero meshes, updates ${cs.full}/${cs.mid}/${cs.far} full/mid/far` : '');
  if (S.transition) {
    const T = S.transition;
    $('#transOut').textContent = `${T.a} ⇄ ${T.b}: ${T.cycles} transitions, worst contact before correction ${(T.worst * 1000).toFixed(1)} mm, corrected per frame ${(T.corrected * 1000).toFixed(1)} mm`;
  }
}

let scrubbing = false;
function updateTimelineRange() {
  const a = S.A;
  if (!a?.anim.base) return;
  const dur = a.anim.clipDur(a.anim.base.clip);
  $('#scrub').max = dur;
  $('#clipName').textContent = a.anim.base.name;
}
function updateTimeline() {
  const a = S.A;
  if (!a?.anim.base || scrubbing) return;
  const dur = a.anim.clipDur(a.anim.base.clip);
  const t = a.anim.base.clip.loop || a.anim.base.clip.gait ? ((a.anim.base.t % dur) + dur) % dur : Math.min(dur, a.anim.base.t);
  $('#scrub').value = t;
  $('#tc').textContent = `${t.toFixed(2)} / ${dur.toFixed(2)} s · frame ${Math.round(t * 30)}`;
}
function syncPlayButton() { $('#play').textContent = S.playing ? '❚❚' : '▶'; $('#play').setAttribute('aria-label', S.playing ? 'Pause' : 'Play'); }
function highlightClip() { for (const b of document.querySelectorAll('[data-clip]')) b.classList.toggle('on', b.dataset.clip === S.clip); }

function slider(label, value, { min, max, step }, onInput, fmt = (v) => (+v).toFixed(2)) {
  const out = el('output', {}, fmt(value));
  const inp = el('input', { type: 'range', min, max, step, value, 'aria-label': label });
  inp.addEventListener('input', () => { out.textContent = fmt(inp.value); onInput(+inp.value); });
  return el('label', { class: 'row' }, el('span', {}, label), inp, out);
}
function select(label, value, options, onChange) {
  const s = el('select', { 'aria-label': label }, options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return el('option', { value: v, selected: v === value }, t); }));
  s.addEventListener('change', () => onChange(s.value));
  return el('label', { class: 'row' }, el('span', {}, label), s);
}
function colour(label, value, onChange) {
  const i = el('input', { type: 'color', value, 'aria-label': label });
  i.addEventListener('input', () => onChange(i.value));
  return el('label', { class: 'row' }, el('span', {}, label), i);
}
function check(label, value, onChange) {
  const i = el('input', { type: 'checkbox', checked: value });
  i.addEventListener('change', () => onChange(i.checked));
  return el('label', { class: 'row check' }, i, el('span', {}, label));
}
function button(label, onClick, cls = '') { return el('button', { class: 'btn ' + cls, onclick: onClick, type: 'button' }, label); }
function section(title, ...kids) { return el('details', { class: 'sec', open: true }, el('summary', {}, title), el('div', { class: 'secbody' }, ...kids)); }

let rebuildTimer = null;
function editDNA(fn, immediate = false) {
  fn(S.dna);
  clearTimeout(rebuildTimer);
  const go = () => { S.A.rebuild(S.dna); buildSceneExtras(); if (S.setName === 'duet') place(S.A, S.A.station || S.set.stations.a); };
  if (immediate) go(); else rebuildTimer = setTimeout(go, 140);
}

function loadPreset(key) {
  S.presetKey = key;
  S.dna = key === 'random' ? randomCitizen((Math.random() * 1e9) | 0) : cloneDNA(PRESETS[key]);
  if (S.A) S.A.rebuild(S.dna);
  else S.A = new Actor(S.dna);
  for (const b of document.querySelectorAll('[data-preset]')) b.classList.toggle('on', b.dataset.preset === key);
  buildSceneExtras();
  renderPanel();
  $('#who').textContent = `${S.dna.name} — ${S.dna.role}`;
}

const TABS = ['Citizen', 'Outfit', 'Animate', 'Inspect', 'Validate', 'Scene', 'Data'];
S.tab = 'Animate';

function renderPanel() {
  const body = $('#panelBody');
  body.innerHTML = '';
  for (const b of document.querySelectorAll('#tabs button')) b.setAttribute('aria-selected', b.dataset.tab === S.tab);
  const d = S.dna;
  const groupSliders = (obj, ranges, key) => Object.entries(ranges).map(([k, r]) => slider(r.label, obj[k], r, (v) => editDNA((x) => (x[key][k] = v))));
  if (S.tab === 'Citizen') {
    body.append(
      section('Identity',
        el('label', { class: 'row' }, el('span', {}, 'Name'), el('input', { type: 'text', value: d.name, oninput: (e) => { d.name = e.target.value; $('#who').textContent = `${d.name} — ${d.role}`; } })),
        el('div', { class: 'btnrow' }, ARCHETYPES.map((ar) => button(ar, () => { S.dna = randomCitizen((Math.random() * 1e9) | 0, ar); S.A.rebuild(S.dna); buildSceneExtras(); renderPanel(); $('#who').textContent = `${S.dna.name} — ${S.dna.role}`; }, 'small'))),
        el('p', { class: 'hint' }, 'Archetype buttons generate a seeded citizen as a starting point. Every value stays editable.')),
      section('Body proportions', ...groupSliders(d.body, BODY_RANGES, 'body')),
      section('Porcelain face', ...groupSliders(d.face, FACE_RANGES, 'face')),
      section('Finish and ornament',
        colour('Porcelain', d.finish.porcelain, (v) => editDNA((x) => (x.finish.porcelain = v))),
        slider('Glaze gloss', d.finish.gloss, { min: 0, max: 1, step: 0.01 }, (v) => editDNA((x) => (x.finish.gloss = v))),
        select('Metal fittings', d.finish.metal, METALS, (v) => editDNA((x) => (x.finish.metal = v), true)),
        colour('Frame', d.finish.frame, (v) => editDNA((x) => (x.finish.frame = v))),
        select('Face paint', d.finish.paint, PAINT_STYLES, (v) => editDNA((x) => (x.finish.paint = v), true)),
        colour('Paint colour', d.finish.paintColor, (v) => editDNA((x) => (x.finish.paintColor = v))),
        slider('Blush', d.finish.blush, { min: 0, max: 1, step: 0.01 }, (v) => editDNA((x) => (x.finish.blush = v))),
        colour('Lip lacquer', d.finish.lip, (v) => editDNA((x) => (x.finish.lip = v))),
        colour('Brows', d.finish.brow, (v) => editDNA((x) => (x.finish.brow = v))),
        slider('Cracks', d.finish.cracks, { min: 0, max: 1, step: 0.01 }, (v) => editDNA((x) => (x.finish.cracks = v))),
        select('Repairs', d.finish.repairs, REPAIR_STYLES, (v) => editDNA((x) => (x.finish.repairs = v), true)),
        colour('Iris glass', d.eyes.iris, (v) => editDNA((x) => (x.eyes.iris = v))),
        select('Hair sculpt', d.hair.style, HAIR_STYLES, (v) => editDNA((x) => (x.hair.style = v), true)),
        select('Beard', d.hair.beard, BEARD_STYLES, (v) => editDNA((x) => (x.hair.beard = v), true)),
        select('Hair finish', d.hair.finish, HAIR_FINISH, (v) => editDNA((x) => (x.hair.finish = v), true)),
        select('Marks', d.finish.marks, MARKS, (v) => editDNA((x) => (x.finish.marks = v), true)),
        select('Ears', d.finish.ears, EARS, (v) => editDNA((x) => (x.finish.ears = v), true)),
        colour('Hair lacquer', d.hair.color, (v) => editDNA((x) => (x.hair.color = v)))),
      section('Persona (drives posture and gait)', ...groupSliders(d.persona, PERSONA_RANGES, 'persona')),
      section('Condition (deterioration)', ...groupSliders(d.condition, CONDITION_RANGES, 'condition'),
        el('p', { class: 'hint' }, 'Low energy slows the gait, droops the lids, dims the core and eyes, and adds a tremble. Damage produces a limp or a hanging arm. Heavy wear adds a mismatched replacement limb.')),
    );
  } else if (S.tab === 'Outfit') {
    const rows = Object.entries(GARMENTS).map(([type, def]) => {
      const item = d.outfit.find((g) => g.type === type);
      const conflict = d.outfit.find((g) => g.type !== type && GARMENTS[g.type].slot === def.slot);
      const box = el('div', { class: 'garment' + (item ? ' worn' : '') },
        check(def.label + (conflict && !item ? ` (replaces ${GARMENTS[conflict.type].label.toLowerCase()})` : ''), !!item, (on) => editDNA((x) => {
          x.outfit = x.outfit.filter((g) => g.type !== type && (!on || GARMENTS[g.type].slot !== def.slot));
          if (on) x.outfit.push({ type, color: '#6b5a48', trim: '#b08d57', ...Object.fromEntries(Object.entries(def.params).map(([p, o]) => [p, o[0]])) });
          x.outfit = sanitizeDNA(x).outfit;
          setTimeout(renderPanel, 200);
        }, true)));
      if (item) {
        box.append(colour('Cloth', item.color, (v) => editDNA((x) => (x.outfit.find((g) => g.type === type).color = v))));
        box.append(colour('Trim', item.trim, (v) => editDNA((x) => (x.outfit.find((g) => g.type === type).trim = v))));
        for (const [p, opts] of Object.entries(def.params)) box.append(select(p, item[p], opts, (v) => editDNA((x) => (x.outfit.find((g) => g.type === type)[p] = v), true)));
      }
      return box;
    });
    body.append(section('Garments', el('p', { class: 'hint' }, 'Garments are shrink-wrapped to this body and to the layers beneath. Anything fully covered is removed from the body mesh so it cannot poke through.'), ...rows));
  } else if (S.tab === 'Animate') {
    const groups = Object.entries(CLIP_GROUPS).map(([g, list]) => section(g, el('div', { class: 'clips' }, list.map((n) => el('button', { class: 'clip' + (n === S.clip ? ' on' : ''), 'data-clip': n, type: 'button', onclick: () => { S.A.anim.manual = null; playClip(n); } }, n)))));
    body.append(
      ...groups,
      section('Layers and controls',
        select('Upper-body overlay', S.overlay, [['', 'none'], ...Object.entries(CLIPS).filter(([, c]) => c && c.upper).map(([k]) => [k, k])], (v) => { S.overlay = v; S.A.anim.setOverlay(v || null); }),
        select('Expression override', S.face || '', [['', 'from clip'], ...Object.keys(EXPRESSIONS).map((k) => [k, k])], (v) => { S.face = v || null; S.A.anim.faceOverride = S.face; }),
        slider('Crossfade (s)', S.fade, { min: 0, max: 1.2, step: 0.05 }, (v) => (S.fade = v)),
        check('Eyes and head follow the camera', S.lookAtCamera, (v) => (S.lookAtCamera = v)),
        check('Overlapping action (distal lag)', S.flags?.overlap ?? true, (v) => { (S.flags ||= {}).overlap = v; applyAnimFlags(S.A); }),
        check('Collision correction', S.flags?.correct ?? true, (v) => { (S.flags ||= {}).correct = v; applyAnimFlags(S.A); }),
        check('Foot and hand IK', S.flags?.ik ?? true, (v) => { (S.flags ||= {}).ik = v; applyAnimFlags(S.A); }),
        check('Garment pushout (cloth yields to limbs)', S.flags?.pushout ?? true, (v) => { (S.flags ||= {}).pushout = v; applyAnimFlags(S.A); }),
        check('Skirt and coat-tail dynamics', S.flags?.secondary ?? true, (v) => { (S.flags ||= {}).secondary = v; applyAnimFlags(S.A); })),
      section('Transition tester',
        el('div', { class: 'two' },
          select('From', S.tA || 'idle', Object.keys(CLIPS), (v) => (S.tA = v)),
          select('To', S.tB || 'walk', Object.keys(CLIPS), (v) => (S.tB = v))),
        el('div', { class: 'btnrow' },
          button('Loop transition', () => { S.transition = { a: S.tA || 'idle', b: S.tB || 'walk', t: 0, phase: 0, hold: 1.6, fade: S.fade || 0.3, worst: 0, corrected: 0, cycles: 0 }; S.A.anim.play(S.transition.a, { fade: 0.2 }); S.playing = true; syncPlayButton(); }),
          button('Stop', () => (S.transition = null), 'ghost')),
        el('p', { class: 'hint', id: 'transOut' }, 'Plays A and B back and forth with the chosen crossfade and reports the deepest contact found mid-blend.')),
    );
  } else if (S.tab === 'Inspect') {
    const jsel = S.joint || 'upperArm_L';
    const lim = S.A.char.rig.limits[jsel];
    const cur = S.A.anim.manual?.[jsel] || [0, 0, 0];
    const R2D = 180 / Math.PI;
    const setJ = (i, v) => { const m = (S.A.anim.manual ||= {}); m[jsel] = (m[jsel] || [0, 0, 0]).slice(); m[jsel][i] = v; S.A.anim.update(0); };
    body.append(
      section('Views',
        check('Skeleton', S.showSkeleton, (v) => { S.showSkeleton = v; buildSceneExtras(); }),
        check('Collision proxies (red = contact)', S.showProxies, (v) => { S.showProxies = v; buildSceneExtras(); }),
        check('X-ray: body without garments', S.xray, (v) => setXray(v)),
        el('div', { class: 'btnrow' }, ['full', 'face', 'hands', 'feet'].map((m) => button(m, () => frameCamera(m), 'small')),
          button(S.autoRotate ? 'stop turntable' : 'turntable', () => { S.autoRotate = !S.autoRotate; renderPanel(); }, 'small'))),
      section('Joint editor',
        select('Joint', jsel, Object.keys(S.A.char.rig.limits).filter((j) => !j.startsWith('sk')), (v) => { S.joint = v; renderPanel(); }),
        ...['x', 'y', 'z'].map((ax, i) => slider(`${ax} (${(lim[ax][0] * R2D).toFixed(0)}°..${(lim[ax][1] * R2D).toFixed(0)}°)`, cur[i], { min: Math.floor(lim[ax][0] * R2D) - 20, max: Math.ceil(lim[ax][1] * R2D) + 20, step: 1 }, (v) => setJ(i, v), (v) => `${(+v).toFixed(0)}°`)),
        el('p', { class: 'hint' }, 'Sliders run 20° past each limit so you can watch the clamp hold. Manual joints override the clip until cleared.'),
        el('div', { class: 'btnrow' }, button('Random extreme pose', extremePose), button('Clear manual pose', () => { S.A.anim.manual = null; S.A.anim.update(0); renderPanel(); }, 'ghost'))),
      section('This character',
        el('pre', { class: 'mono' }, JSON.stringify(S.A.char.stats, null, 1).replace(/[{}"]/g, '').trim()),
        el('p', { class: 'hint' }, `Hidden under clothing: ${[...S.A.char.hidden].join(', ') || 'nothing'}`)),
    );
  } else if (S.tab === 'Validate') {
    const out = el('div', { id: 'valOut' });
    body.append(
      section('Automated penetration checks',
        el('p', { class: 'hint' }, `Samples every clip at 20 frames and tests capsule contacts (with clothing), garment poke-through (skinned vertices vs bare-body capsules), feet and lying bodies against the surface, and held props. Warn above ${THRESH.warn * 1000} mm, fail above ${THRESH.fail * 1000} mm.`),
        el('div', { class: 'btnrow' },
          button('Validate the three foundations', () => runValidation(['ilse', 'brann', 'casimir'])),
          button('Validate current character', () => runValidation(['current'])),
          button('Proportion sweep (8 random citizens)', () => runValidation(ARCHETYPES.map((a, i) => 'rand:' + a + ':' + (4242 + i * 31))), 'ghost')),
        el('div', { id: 'valProgress', class: 'hint' }), out),
    );
    if (S.validation) renderValidation();
  } else if (S.tab === 'Scene') {
    body.append(
      section('Test set', el('div', { class: 'clips' }, Object.entries({ stage: 'Turntable', room: 'Furniture room', stairs: 'Stairs and slope', duet: 'Two characters', plaza: 'Crowd stress test' }).map(([k, v]) => el('button', { class: 'clip' + (k === S.setName ? ' on' : ''), type: 'button', onclick: () => { loadSet(k); renderPanel(); } }, v))),
        el('p', { class: 'hint' }, S.setName === 'room' ? 'Furniture clips walk to their station: sit/recharge at the chair, sleep on the bed, work at the table, openDoor at the narrow doorway.' : S.setName === 'stairs' ? 'Walk or run loops up six 16 cm stairs, over a landing and down a 14° ramp. Feet and pelvis follow the ground by IK.' : S.setName === 'plaza' ? 'Seeded citizens across all archetypes. Animation rate and features drop with distance from the camera.' : '')),
      S.setName === 'duet' ? section('Two-character interactions',
        select('Partner', S.B ? S.B.char.dna.id : 'casimir', [['ilse', 'Ilse'], ['brann', 'Brann'], ['casimir', 'Casimir']], (v) => { S.B.rebuild(PRESETS[v]); applyAnimFlags(S.B); place(S.B, S.set.stations.b); }),
        el('div', { class: 'clips' }, Object.entries(DUETS).map(([k, v]) => el('button', { class: 'clip', type: 'button', onclick: () => startDuet(k) }, v.label)))) : null,
      S.setName === 'plaza' ? section('Crowd', slider('Citizens', S.crowd.length || 24, { min: 4, max: 80, step: 1 }, (v) => { S.crowdN = v; clearTimeout(S.crowdT); S.crowdT = setTimeout(() => spawnCrowd(v), 250); }, (v) => (+v).toFixed(0))) : null,
      section('Lighting', el('div', { class: 'clips' }, Object.entries(LIGHTING).map(([k, v]) => el('button', { class: 'clip' + (k === S.light ? ' on' : ''), type: 'button', onclick: () => { S.light = k; lighting.apply(k, S.set.focus); renderPanel(); } }, v.label)))),
      section('Rendering',
        select('Material quality', quality.level, [['high', 'High (clearcoat, sheen)'], ['low', 'Low (mobile)']], (v) => { quality.level = v; S.A.rebuild(S.dna); S.B?.rebuild(S.B.char.dna); buildSceneExtras(); }),
        slider('Resolution scale', renderer.getPixelRatio(), { min: 0.5, max: Math.min(2, devicePixelRatio), step: 0.25 }, (v) => { renderer.setPixelRatio(v); resize(); }),
        check('Shadows', renderer.shadowMap.enabled, (v) => { renderer.shadowMap.enabled = v; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); })),
    );
  } else if (S.tab === 'Data') {
    const ta = el('textarea', { rows: 14, spellcheck: 'false', 'aria-label': 'Character configuration JSON' }, JSON.stringify(S.dna, null, 1));
    body.append(section('Character configuration',
      el('p', { class: 'hint' }, 'Versioned DNA: everything needed to rebuild this citizen. Import accepts partial or older configs; values are clamped to safe ranges.'),
      ta,
      el('div', { class: 'btnrow' },
        button('Copy', async () => { try { await navigator.clipboard.writeText(ta.value); status('Configuration copied.'); } catch { ta.select(); status('Select-all done: copy with your keyboard or long-press.'); } }),
        button('Download .json', () => { const b = new Blob([ta.value], { type: 'application/json' }); const a = el('a', { href: URL.createObjectURL(b), download: (S.dna.id || 'citizen') + '.json' }); document.body.append(a); a.click(); a.remove(); }, 'ghost'),
        button('Import from text', () => { try { S.dna = sanitizeDNA(JSON.parse(ta.value)); S.A.rebuild(S.dna); buildSceneExtras(); renderPanel(); status('Imported.'); } catch (e) { status('Could not read that JSON: ' + e.message); } }),
        el('label', { class: 'btn ghost file' }, 'Open file', el('input', { type: 'file', accept: '.json,application/json', onchange: async (e) => { const f = e.target.files[0]; if (!f) return; ta.value = await f.text(); } })))));
  }
}

function frameCamera(mode) {
  S.camMode = mode;
  const a = S.A.char, H = a.M.H;
  const head = a.bone('head').getWorldPosition(new THREE.Vector3());
  const yaw = a.group.rotation.y;
  const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const side = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const dist = { full: H * 2.6, face: H * 0.32, hands: H * 0.6, feet: H * 0.7 }[mode];
  const focus = mode === 'face' ? head.clone().add(new THREE.Vector3(0, a.M.headH * 0.3, 0)) : mode === 'hands' ? a.bone('hand_R').getWorldPosition(new THREE.Vector3()) : mode === 'feet' ? a.bone('foot_L').getWorldPosition(new THREE.Vector3()) : a.bone('hips').getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -H * 0.02, 0));
  controls.target.copy(focus);
  camera.position.copy(focus).addScaledVector(fwd, dist).addScaledVector(side, dist * 0.35).add(new THREE.Vector3(0, mode === 'feet' ? 0.15 : dist * 0.08, 0));
}

async function runValidation(list) {
  const out = [];
  const prog = $('#valProgress');
  const savedPreset = S.presetKey, savedDNA = S.dna, savedSet = S.setName, savedPlaying = S.playing;
  S.playing = false;
  if (S.setName !== 'stage') loadSet('stage');
  const clips = Object.values(CLIP_GROUPS).flat();
  for (const key of list) {
    let dna;
    if (key === 'current') dna = savedDNA;
    else if (key.startsWith('rand:')) { const [, ar, seed] = key.split(':'); dna = randomCitizen(+seed, ar); }
    else dna = PRESETS[key];
    S.A.rebuild(dna);
    S.A.anim.manual = null;
    const station = S.set.stations.center;
    place(S.A, station);
    let n = 0;
    const rows = await validateCharacter(S.A.char, S.A.anim, S.A.props, { ...envFor(S.A, station), seatY: 0.49 }, clips, {
      samples: 20,
      onRow: () => { n++; if (prog) prog.textContent = `${dna.name}: ${n}/${clips.length} clips`; },
      yieldFn: () => new Promise((r) => setTimeout(r, 0)),
    });
    out.push({ name: dna.name, key, rows });
  }
  S.validation = out;
  window.__validation = out;
  S.dna = savedDNA; S.presetKey = savedPreset;
  S.A.rebuild(S.dna);
  if (savedSet !== 'stage') loadSet(savedSet);
  S.playing = savedPlaying;
  playClip(S.clip, { fade: 0 });
  renderValidation();
  window.__validationDone = true;
}

function renderValidation() {
  const out = $('#valOut');
  if (!out || !S.validation) return;
  out.innerHTML = '';
  const V = S.validation;
  const clips = V[0].rows.map((r) => r.clip);
  let pass = 0, warn = 0, fail = 0;
  for (const c of V) for (const r of c.rows) r.status === 'pass' ? pass++ : r.status === 'warn' ? warn++ : fail++;
  out.append(el('p', { class: 'summary' }, `${pass} pass · ${warn} warn · ${fail} fail across ${V.length} character${V.length > 1 ? 's' : ''} and ${clips.length} clips`));
  const table = el('table', { class: 'val' },
    el('thead', {}, el('tr', {}, el('th', {}, 'clip'), V.map((c) => el('th', {}, c.name.split(' ')[0])))),
    el('tbody', {}, clips.map((clip, i) => el('tr', {}, el('td', {}, clip), V.map((c) => {
      const r = c.rows[i];
      return el('td', { class: r.status, title: `${r.worstKind}: ${r.detail} at ${r.worstT.toFixed(2)} s` },
        el('button', { type: 'button', onclick: () => inspectResult(c, r) }, r.worst > 0.0005 ? (r.worst * 1000).toFixed(1) : '0'));
    })))));
  out.append(el('div', { class: 'scroll' }, table), el('p', { class: 'hint' }, 'Values are the deepest visible penetration in millimetres. Tap a cell to load that character, clip and frame, paused, with proxies shown.'));
}

function inspectResult(c, r) {
  if (c.key === 'current') { /* keep */ } else if (c.key.startsWith('rand:')) { const [, ar, seed] = c.key.split(':'); S.dna = randomCitizen(+seed, ar); }
  else { S.dna = cloneDNA(PRESETS[c.key]); S.presetKey = c.key; }
  if (S.setName !== 'stage') loadSet('stage');
  S.A.rebuild(S.dna);
  S.clip = r.clip;
  setStageFor(r.clip);
  S.A.anim.seek(r.clip, r.worstT, 6);
  S.playing = false; syncPlayButton();
  S.showProxies = true; buildSceneExtras();
  status(`${c.name} · ${r.clip} @ ${r.worstT.toFixed(2)} s — ${r.worstKind}: ${r.detail} (${(r.worst * 1000).toFixed(1)} mm)`);
  $('#who').textContent = `${S.dna.name} — ${S.dna.role}`;
  updateTimelineRange();
}

function buildChrome() {
  const tabs = $('#tabs');
  for (const t of TABS) tabs.append(el('button', { type: 'button', role: 'tab', 'data-tab': t, onclick: () => { S.tab = t; renderPanel(); } }, t));
  const pre = $('#presets');
  for (const [k, label] of [['ilse', 'Ilse · slender courier'], ['brann', 'Brann · broad mechanic'], ['casimir', 'Casimir · aristocrat'], ['random', 'Random citizen']]) pre.append(el('button', { type: 'button', 'data-preset': k, onclick: () => loadPreset(k) }, label));
  $('#play').addEventListener('click', () => { S.playing = !S.playing; if (S.playing) S.A.anim.manual = null; syncPlayButton(); });
  $('#stepB').addEventListener('click', () => { S.playing = false; syncPlayButton(); const b = S.A.anim.base; S.A.anim.seek(b.name, Math.max(0, b.t - 1 / 30)); });
  $('#stepF').addEventListener('click', () => { S.playing = false; syncPlayButton(); S.stepPending = 1 / 30; });
  const sc = $('#scrub');
  sc.addEventListener('pointerdown', () => { scrubbing = true; S.playing = false; syncPlayButton(); });
  sc.addEventListener('input', () => { S.A.anim.seek(S.A.anim.base.name, +sc.value); $('#tc').textContent = `${(+sc.value).toFixed(2)} s · frame ${Math.round(sc.value * 30)}`; });
  sc.addEventListener('change', () => (scrubbing = false));
  sc.addEventListener('pointerup', () => (scrubbing = false));
  $('#speed').addEventListener('change', (e) => { S.speed = +e.target.value; S.A.anim.speed = S.speed; if (S.B) S.B.anim.speed = S.speed; });
  $('#panelToggle').addEventListener('click', () => document.body.classList.toggle('panel-closed'));
  addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.code === 'Space') { e.preventDefault(); $('#play').click(); }
    if (e.key === ',') $('#stepB').click();
    if (e.key === '.') $('#stepF').click();
  });
  // controller: shoulder buttons cycle clips, A toggles play
  let lastPad = {};
  const pad = () => {
    const gp = navigator.getGamepads?.()[0];
    if (gp) {
      const all = Object.values(CLIP_GROUPS).flat();
      const idx = all.indexOf(S.clip);
      const pressed = (i) => gp.buttons[i]?.pressed && !lastPad[i];
      if (pressed(5)) playClip(all[(idx + 1) % all.length]);
      if (pressed(4)) playClip(all[(idx - 1 + all.length) % all.length]);
      if (pressed(0)) $('#play').click();
      const ax = gp.axes[2] || 0, ay = gp.axes[3] || 0;
      if (Math.abs(ax) > 0.15 || Math.abs(ay) > 0.15) {
        const off = camera.position.clone().sub(controls.target);
        const sph = new THREE.Spherical().setFromVector3(off);
        sph.theta -= ax * 0.04; sph.phi = Math.min(2.8, Math.max(0.2, sph.phi - ay * 0.03));
        camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sph));
      }
      lastPad = gp.buttons.map((b) => b.pressed);
    }
    requestAnimationFrame(pad);
  };
  pad();
}

/* ------------------------------------------------------------------------ */

buildChrome();
loadPreset(new URLSearchParams(location.search).get('c') || 'ilse');
loadSet(new URLSearchParams(location.search).get('set') || 'stage');
const startClip = new URLSearchParams(location.search).get('clip');
if (startClip && CLIPS[startClip]) playClip(startClip, { fade: 0 });
renderPanel();
syncPlayButton();
resize();
frameCamera('full');
S.camMode = 'full';
requestAnimationFrame(tick);
window.__done = true;
window.__api = { findContacts, setXray, playClip, loadPreset, loadSet, frameCamera, runValidation, startDuet, S, camera, controls, renderer, THREE };
