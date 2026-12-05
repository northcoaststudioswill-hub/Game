import * as THREE from 'three';
import { POST_V, POST_F, SPARK_V, SPARK_F, TRAIL_V, TRAIL_F } from './shaders.js';
import { Anim, CLIPS, applyPose } from './anim.js';
import { U, clamp, sm, height, walkable, riverZ, WATER_Y, buildValley, makeOutlines, buildAssayer, keepAlpha } from './world.js';
import { buildFighter } from './fighter.js';

THREE.ColorManagement.enabled = false;
const $ = s => document.querySelector(s);
const V3 = THREE.Vector3;
const D2R = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
const easeIO = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

const isTouch = matchMedia('(pointer: coarse)').matches;
const S = { look: 'assay', anim: 'twos', outlines: 'on', bloom: 'on', impact: 'on', gloves: 'on', quality: 'high', grime: 0.35 };
document.body.classList.toggle('touch', isTouch);

// ---------------------------------------------------------------- renderer
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setClearColor(U.uFogCol.value, 0);
renderer.autoClear = true;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 600);
const outlines = makeOutlines();
const { sky, grass } = buildValley(scene, outlines);

let rt = null, pr = 1;
const post = new THREE.ShaderMaterial({
  uniforms: {
    tScene: { value: null }, uRes: { value: new THREE.Vector2() }, uTime: U.uTime, uBloom: { value: 1 }, uMode: { value: 0 },
    uImpact: { value: 0 }, uPx: { value: 1 }, uVig: { value: 0.55 }, uFlash: { value: 0 },
  },
  vertexShader: POST_V, fragmentShader: POST_F, depthTest: false, depthWrite: false,
});
const postScene = new THREE.Scene();
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

function makeTarget() {
  if (rt) rt.dispose();
  pr = S.quality === 'high' ? Math.min(devicePixelRatio, 2) : Math.min(devicePixelRatio, 1.25);
  rt = new THREE.WebGLRenderTarget(4, 4, {
    samples: S.quality === 'high' ? 4 : 0, generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
  });
  post.uniforms.tScene.value = rt.texture;
  grass.count = S.quality === 'high' ? grass.userData.full : Math.floor(grass.userData.full * 0.4);
  resize();
}
const ISO = { az: 38 * D2R, el: 36 * D2R, dist: 24, fov: 28 };
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  rt.setSize(Math.floor(w * pr), Math.floor(h * pr));
  post.uniforms.uRes.value.set(w * pr, h * pr); post.uniforms.uPx.value = pr;
  spark.mat.uniforms.uPx.value = pr;
  cam.aspect = w / h;
  ISO.fov = cam.aspect < 1 ? 34 : 28;
  const need = (cam.aspect < 1 ? 3.8 : 4.6) / (Math.tan(ISO.fov * D2R / 2) * Math.min(cam.aspect, 1.6));
  ISO.dist = clamp(need, 19, 27);
}

// ---------------------------------------------------------------- people
// Kael: ivory and gilt plate, Violet's short cape, the valve ram, gold hair with one dark streak,
// gold-leaf eyes, a soot smudge, Seren's washer on a cord.
const KAEL = {
  plate: '#efe6d2', trim: '#e0b04a', cloth: '#563782', under: '#3a2550', skin: '#c99a78', hair: '#ecc25a', hairGold: 0.4,
  brow: '#8a6a2e', streak: '#2a1e18', smudge: true, eye: '#f2c95c', eyeGlow: 0.7, washer: true, ram: true, cape: '#5a3a86', rimCol: '#ffcf6a',
};
// House Teal cadets: white enamel, teal cloth, helms with a crest, blunt practice blades.
const TEAL = {
  plate: '#f2f1ea', trim: '#cdbf98', cloth: '#2b8a85', under: '#24605d', crest: '#2b8a85', skin: '#d8ae8c', helm: true,
  steel: '#a9a79c', rimCol: '#4fe3d4', leather: '#3a3530',
};

const player = mkFighter(KAEL, 0, 2.2, Math.PI);
player.hitSet = new Set(); player.chain = 0; player.buf = 0;
const foes = [mkFighter(TEAL, -2.6, -2.2, 0.3), mkFighter(TEAL, 2.9, -1.2, -0.4)];
foes.forEach((f, i) => { f.id = i; f.hp = 5; f.cool = 1 + i; f.state = 'approach'; });
const assayer = buildAssayer(scene, outlines);
let token = null;

function mkFighter(spec, x, z, face) {
  const rig = buildFighter(scene, outlines, spec);
  return { rig, anim: new Anim(), pos: new V3(x, 0, z), vel: new V3(), face, state: 'idle', st: 0 };
}
const groundY = p => Math.max(height(p.x, p.z), -0.62);

// ---------------------------------------------------------------- effects
const spark = (() => {
  const N = 160, pos = new Float32Array(N * 3), life = new Float32Array(N), vel = [];
  for (let i = 0; i < N; i++) vel.push(new V3());
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aLife', new THREE.BufferAttribute(life, 1));
  const mat = keepAlpha(new THREE.ShaderMaterial({ uniforms: { uPx: { value: 1 } }, vertexShader: SPARK_V, fragmentShader: SPARK_F }), true);
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  let next = 0;
  return {
    mat,
    burst(at, n, power) {
      for (let k = 0; k < n; k++) {
        const i = next++ % N;
        pos[i * 3] = at.x; pos[i * 3 + 1] = at.y; pos[i * 3 + 2] = at.z;
        vel[i].set(Math.random() - 0.5, Math.random() * 0.8 + 0.2, Math.random() - 0.5).normalize().multiplyScalar(power * (0.5 + Math.random()));
        life[i] = 1;
      }
    },
    tick(dt) {
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) continue;
        life[i] -= dt * 2.6; vel[i].y -= 9 * dt;
        pos[i * 3] += vel[i].x * dt; pos[i * 3 + 1] += vel[i].y * dt; pos[i * 3 + 2] += vel[i].z * dt;
      }
      g.attributes.position.needsUpdate = true; g.attributes.aLife.needsUpdate = true;
    },
  };
})();

const trail = (() => {
  const N = 28, LIFE = 0.17, pos = new Float32Array(N * 6), al = new Float32Array(N * 2), idx = [];
  for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aA', new THREE.BufferAttribute(al, 1));
  g.setIndex(idx);
  const mat = keepAlpha(new THREE.ShaderMaterial({ vertexShader: TRAIL_V, fragmentShader: TRAIL_F, side: THREE.DoubleSide }), true);
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 4; scene.add(mesh);
  const samples = [];
  return {
    clear() { samples.length = 0; },
    push(b, t) { samples.unshift({ b: b.clone(), t: t.clone(), age: 0 }); if (samples.length > N) samples.pop(); },
    tick(dt) {
      for (const s of samples) s.age += dt;
      while (samples.length && samples[samples.length - 1].age > LIFE) samples.pop();
      samples.forEach((s, i) => {
        pos.set([s.b.x, s.b.y, s.b.z, s.t.x, s.t.y, s.t.z], i * 6);
        const a = (1 - s.age / LIFE) * (1 - i / N);
        al[i * 2] = a * 0.15; al[i * 2 + 1] = a;
      });
      g.setDrawRange(0, Math.max(0, samples.length - 1) * 6);
      g.attributes.position.needsUpdate = true; g.attributes.aA.needsUpdate = true;
    },
  };
})();

let stopT = 0, trauma = 0, impactT = 0, flash = 0, fovKick = 0, timeScale = 1;
const tipW = new V3(), baseW = new V3();

// ---------------------------------------------------------------- input
const keys = new Set();
const latch = { strike: false, dodge: false, eleven: false };
const stick = { x: 0, y: 0 };
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input')) return;
  const k = e.key.toLowerCase();
  if (!e.repeat) {
    if (k === 'j' || k === 'z' || k === ' ') latch.strike = true;
    if (k === 'k' || k === 'x' || k === 'shift') latch.dodge = true;
    if (k === 'l' || k === 'c' || k === 'e') latch.eleven = true;
    if (k === 'p') togglePanel();
    skipIntro();
  }
  keys.add(k);
  if (k.startsWith('arrow') || k === ' ') e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

const touch = $('#touch'), knob = $('#stick i'), stickEl = $('#stick');
let stickId = null, sx0 = 0, sy0 = 0;
touch.addEventListener('pointerdown', e => {
  skipIntro();
  if (e.target.closest('button')) return;
  if (e.clientX > innerWidth * 0.55 || stickId !== null) return;
  stickId = e.pointerId; sx0 = e.clientX; sy0 = e.clientY;
  stickEl.style.left = sx0 + 'px'; stickEl.style.top = sy0 + 'px'; stickEl.classList.add('on');
  touch.setPointerCapture(e.pointerId);
});
touch.addEventListener('pointermove', e => {
  if (e.pointerId !== stickId) return;
  let dx = e.clientX - sx0, dy = e.clientY - sy0; const m = Math.hypot(dx, dy), R = 46;
  if (m > R) { dx *= R / m; dy *= R / m; }
  stick.x = dx / R; stick.y = -dy / R;
  knob.style.transform = `translate(${dx}px,${dy}px)`;
});
const endStick = e => { if (e.pointerId !== stickId) return; stickId = null; stick.x = stick.y = 0; knob.style.transform = ''; stickEl.classList.remove('on'); };
touch.addEventListener('pointerup', endStick); touch.addEventListener('pointercancel', endStick);
for (const [id, k] of [['#bA', 'strike'], ['#bB', 'dodge'], ['#bE', 'eleven']]) {
  $(id).addEventListener('pointerdown', e => { e.preventDefault(); latch[k] = true; skipIntro(); });
}
let padPrev = [];
function readPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && [...pads].find(x => x);
  if (!p) return null;
  const b = i => p.buttons[i] && p.buttons[i].pressed;
  const edge = i => b(i) && !padPrev[i];
  if (edge(0) || edge(2)) latch.strike = true;
  if (edge(1)) latch.dodge = true;
  if (edge(3) || edge(5)) latch.eleven = true;
  if (edge(9)) togglePanel();
  if (p.buttons.some((x, i) => x.pressed && !padPrev[i])) skipIntro();
  padPrev = p.buttons.map(x => x.pressed);
  let x = p.axes[0] || 0, y = -(p.axes[1] || 0);
  if (b(14)) x = -1; if (b(15)) x = 1; if (b(12)) y = 1; if (b(13)) y = -1;
  return Math.hypot(x, y) > 0.18 ? { x, y } : { x: 0, y: 0 };
}
function moveInput() {
  let x = 0, y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y += 1;
  if (keys.has('s') || keys.has('arrowdown')) y -= 1;
  x += stick.x; y += stick.y;
  const pad = readPad(); if (pad) { x += pad.x; y += pad.y; }
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  // Camera-relative: up on the stick is away from the camera.
  const fx = -Math.sin(ISO.az), fz = -Math.cos(ISO.az), rx = Math.cos(ISO.az), rz = -Math.sin(ISO.az);
  return { x: rx * x + fx * y, z: rz * x + fz * y, m: Math.min(1, m) };
}

// ---------------------------------------------------------------- fury
let fury = 0;
const tallyEl = $('#tally');
tallyEl.innerHTML = Array.from({ length: 11 }, (_, i) => {
  const g = Math.floor(i / 5), k = i % 5, x0 = 8 + g * 74;
  return k < 4 ? `<path d="M${x0 + k * 13} 8 l${(i * 7) % 3 - 1} 28"/>` : `<path d="M${x0 - 6} 30 L${x0 + 50} 12"/>`;
}).join('');
const strokes = [...tallyEl.querySelectorAll('path')];
function addFury(n) { fury = clamp(fury + n * (S.gloves === 'off' ? 1.5 : 1), 0, 100); }
function drawFury() {
  const lit = Math.floor(fury / 100 * 11 + 1e-6);
  strokes.forEach((p, i) => p.classList.toggle('on', i < lit));
  const full = fury >= 100;
  tallyEl.classList.toggle('full', full);
  $('#bE').classList.toggle('ready', full);
  $('#furyR').value = fury; $('#furyV').textContent = Math.round(fury);
}

// ---------------------------------------------------------------- combat
const ATK = [
  { clip: 'atk1', chainAt: 0.19, lunge: 2.6, dmg: 1, range: 1.95, arc: 80 },
  { clip: 'atk2', chainAt: 0.18, lunge: 2.4, dmg: 1, range: 1.95, arc: 80 },
  { clip: 'atk3', chainAt: 9, lunge: 3.4, dmg: 2, range: 2.1, arc: 70, big: true },
];
function nearestFoe(p, max) {
  let best = null, bd = max;
  for (const f of foes) { if (f.state === 'down' || f.state === 'gone') continue; const d = f.pos.distanceTo(p.pos); if (d < bd) { bd = d; best = f; } }
  return best;
}
function startAttack(i) {
  const P = player; P.state = 'attack'; P.st = 0; P.chain = i; P.buf = 0; P.hitSet.clear();
  P.anim.play(ATK[i].clip, { restart: true });
  const f = nearestFoe(P, 3.4);
  if (f) P.aim = Math.atan2(f.pos.x - P.pos.x, f.pos.z - P.pos.z); else P.aim = null;
}
function startDodge(mv) {
  const P = player; P.state = 'dodge'; P.st = 0;
  P.dodge = mv.m > 0.2 ? new V3(mv.x, 0, mv.z).normalize() : new V3(-Math.sin(P.face), 0, -Math.cos(P.face));
  P.face = Math.atan2(P.dodge.x, P.dodge.z);
  P.anim.play('dodge', { restart: true });
}
function hitFoe(f, A) {
  f.hp -= A.dmg;
  const dir = new V3(f.pos.x - player.pos.x, 0, f.pos.z - player.pos.z).normalize();
  f.vel.copy(dir).multiplyScalar(A.big ? 5.5 : 3.2);
  if (token === f) token = null;
  if (f.hp <= 0) { f.state = 'down'; f.st = 0; f.anim.play('down', { restart: true }); }
  else { f.state = 'hurt'; f.st = 0; f.anim.play('hurt', { restart: true }); }
  f.rig.tele.value = 0;
  spark.burst(tipW.clone().lerp(new V3(f.pos.x, groundY(f.pos) + 1.2, f.pos.z), 0.5), A.big ? 26 : 14, A.big ? 6 : 4);
  stopT = A.big ? 0.13 : 0.075; trauma = Math.min(1, trauma + (A.big ? 0.55 : 0.3));
  addFury(A.big ? 16 : 11);
  if (A.big) { fovKick = -3; if (S.impact === 'on') impactT = 0.05; }
}
function hurtPlayer(f) {
  const P = player; P.state = 'hurt'; P.st = 0; P.anim.play('hurt', { restart: true });
  P.vel.set(P.pos.x - f.pos.x, 0, P.pos.z - f.pos.z).normalize().multiplyScalar(4.5);
  trauma = Math.min(1, trauma + 0.35); stopT = 0.06; addFury(8); flash = 0.12;
}

function moveBody(F, dx, dz) {
  const nx = F.pos.x + dx, nz = F.pos.z + dz;
  if (walkable(nx, nz)) { F.pos.x = nx; F.pos.z = nz; }
  else if (walkable(nx, F.pos.z)) F.pos.x = nx;
  else if (walkable(F.pos.x, nz)) F.pos.z = nz;
}
function turn(F, target, dt, rate) { F.face += angDiff(F.face, target) * Math.min(1, dt * rate); }

function updatePlayer(dt, mv) {
  const P = player; P.st += dt;
  if (P.state === 'idle' || P.state === 'run') {
    if (latch.strike) startAttack(0);
    else if (latch.dodge) startDodge(mv);
    else if (latch.eleven) tryEleven();
    else if (mv.m > 0.15) {
      P.state = 'run'; P.anim.play('run'); P.anim.speed = 0.6 + mv.m * 0.55;
      moveBody(P, mv.x * 5 * dt, mv.z * 5 * dt);
      turn(P, Math.atan2(mv.x, mv.z), dt, 14);
    } else { P.state = 'idle'; P.anim.play('idle'); }
  } else if (P.state === 'attack') {
    const A = ATK[P.chain], c = CLIPS[A.clip], t = P.anim.t;
    if (P.aim != null) turn(P, P.aim, dt, 22);
    if (t > c.on * 0.5 && t < c.off) moveBody(P, Math.sin(P.face) * A.lunge * dt, Math.cos(P.face) * A.lunge * dt);
    if (t >= c.on && t <= c.off) {
      for (const f of foes) {
        if (f.state === 'down' || f.state === 'gone' || P.hitSet.has(f)) continue;
        const d = f.pos.distanceTo(P.pos), a = Math.atan2(f.pos.x - P.pos.x, f.pos.z - P.pos.z);
        if (d < A.range && Math.abs(angDiff(P.face, a)) < A.arc * D2R) { P.hitSet.add(f); hitFoe(f, A); }
      }
    }
    if (latch.strike) P.buf = 0.3;
    P.buf -= dt;
    if (latch.dodge && t > c.on) startDodge(mv);
    else if (t >= A.chainAt && P.buf > 0 && P.chain < 2) startAttack(P.chain + 1);
    else if (P.anim.done) { if (P.buf > 0) startAttack(0); else { P.state = 'idle'; P.anim.play('idle'); } }
  } else if (P.state === 'dodge') {
    const u = P.st / 0.34;
    moveBody(P, P.dodge.x * 8 * (1 - u * 0.7) * dt, P.dodge.z * 8 * (1 - u * 0.7) * dt);
    if (P.st > 0.34) { P.state = 'idle'; P.anim.play('idle'); }
  } else if (P.state === 'hurt') {
    moveBody(P, P.vel.x * dt, P.vel.z * dt); P.vel.multiplyScalar(Math.exp(-dt * 8));
    if (P.st > 0.32) { P.state = 'idle'; P.anim.play('idle'); }
  }
  latch.strike = latch.dodge = latch.eleven = false;
}

function updateFoe(f, dt) {
  const P = player; f.st += dt;
  const dx = P.pos.x - f.pos.x, dz = P.pos.z - f.pos.z, d = Math.hypot(dx, dz), toP = Math.atan2(dx, dz);
  f.cool -= dt;
  if (f.state === 'approach') {
    let tx = P.pos.x, tz = P.pos.z;
    const sideF = Math.sign(f.pos.z - riverZ(f.pos.x)), sideP = Math.sign(P.pos.z - riverZ(P.pos.x));
    if (sideF !== sideP) { tx = 0; tz = riverZ(0) + sideP * 4; }
    const want = 1.55 + f.id * 0.25;
    let mx = 0, mz = 0;
    const gx = tx - f.pos.x, gz = tz - f.pos.z, gd = Math.hypot(gx, gz) || 1;
    if (sideF !== sideP || d > want + 0.2) { mx = gx / gd; mz = gz / gd; }
    else if (d < want - 0.3) { mx = -dx / d; mz = -dz / d; }
    else { const s = f.id ? 1 : -1; mx = -dz / d * s * 0.5; mz = dx / d * s * 0.5; }
    for (const o of foes) {
      if (o === f || o.state === 'gone') continue;
      const ox = f.pos.x - o.pos.x, oz = f.pos.z - o.pos.z, od = Math.hypot(ox, oz);
      if (od < 1.3 && od > 0.01) { mx += ox / od * 0.8; mz += oz / od * 0.8; }
    }
    const mm = Math.hypot(mx, mz);
    if (mm > 0.05) {
      moveBody(f, mx / Math.max(1, mm) * 2.7 * dt, mz / Math.max(1, mm) * 2.7 * dt);
      f.anim.play('run'); f.anim.speed = 0.9;
    } else f.anim.play('idle');
    turn(f, mm > 0.05 && d > 3 ? Math.atan2(mx, mz) : toP, dt, 8);
    if (d < 2.1 && f.cool <= 0 && !token && player.state !== 'eleven') { token = f; f.state = 'wind'; f.st = 0; f.anim.play('tele', { restart: true }); }
  } else if (f.state === 'wind') {
    if (f.st < 0.38) turn(f, toP, dt, 10);
    f.rig.tele.value = sm(0, 0.5, f.st) * (0.75 + 0.25 * Math.sin(f.st * 30));
    if (f.st > 0.6) { f.state = 'swing'; f.st = 0; f.hitDone = false; f.anim.play('swing', { restart: true }); f.rig.tele.value = 0; }
  } else if (f.state === 'swing') {
    if (f.st < 0.12) moveBody(f, Math.sin(f.face) * 3 * dt, Math.cos(f.face) * 3 * dt);
    if (f.st > 0.05 && f.st < 0.16 && !f.hitDone) {
      if (d < 1.95 && Math.abs(angDiff(f.face, toP)) < 65 * D2R && player.state !== 'dodge' && player.state !== 'eleven') { f.hitDone = true; hurtPlayer(f); }
    }
    if (f.st > 0.4) { f.state = 'approach'; f.hitDone = false; token = token === f ? null : token; f.cool = 1.2 + Math.random(); }
  } else if (f.state === 'hurt') {
    moveBody(f, f.vel.x * dt, f.vel.z * dt); f.vel.multiplyScalar(Math.exp(-dt * 7));
    if (f.st > 0.38) { f.state = 'approach'; f.cool = Math.max(f.cool, 0.6); }
  } else if (f.state === 'down') {
    moveBody(f, f.vel.x * dt, f.vel.z * dt); f.vel.multiplyScalar(Math.exp(-dt * 6));
    if (f.st > 3.4) { f.state = 'gone'; f.st = 0; }
  } else if (f.state === 'gone') {
    // Back across the ford: a fresh cadet from the far bank.
    const x = f.id ? 1.8 : -1.6;
    f.pos.set(x, 0, riverZ(x) - 7); f.hp = 5; f.state = 'approach'; f.cool = 1.5; f.anim.play('idle', { restart: true });
  }
}

// ---------------------------------------------------------------- camera
const camCur = { p: new V3(), l: new V3(), f: 28 };
const focus = new V3();
let shot = null;
function isoPose(fc) {
  const c = Math.cos(ISO.el) * ISO.dist;
  return { p: new V3(fc.x + Math.sin(ISO.az) * c, fc.y + Math.sin(ISO.el) * ISO.dist, fc.z + Math.cos(ISO.az) * c), l: fc.clone(), f: ISO.fov };
}
function setShot(p0, l0, f0, p1, l1, f1, d) { shot = { p0, l0, f0, p1, l1, f1, d, t: 0 }; }
function blendHome(d) { shot = { p0: camCur.p.clone(), l0: camCur.l.clone(), f0: camCur.f, home: true, d, t: 0 }; }
function updateCamera(dt) {
  focus.lerp(new V3(player.pos.x, groundY(player.pos) + 0.9, player.pos.z), 1 - Math.exp(-dt * 6));
  const iso = isoPose(focus);
  if (shot) {
    shot.t += dt;
    const u = easeIO(clamp(shot.t / shot.d, 0, 1));
    const p1 = shot.home ? iso.p : shot.p1, l1 = shot.home ? iso.l : shot.l1, f1 = shot.home ? iso.f : shot.f1;
    camCur.p.lerpVectors(shot.p0, p1, u); camCur.l.lerpVectors(shot.l0, l1, u); camCur.f = lerp(shot.f0, f1, u);
    if (shot.home && shot.t >= shot.d) shot = null;
  } else { camCur.p.copy(iso.p); camCur.l.copy(iso.l); camCur.f = iso.f; }
  trauma = Math.max(0, trauma - dt * 2.2);
  const k = trauma * trauma * (shot ? 0.12 : 0.3), t = U.uTime.value;
  cam.position.copy(camCur.p).add(new V3(Math.sin(t * 41) + Math.sin(t * 67) * 0.5, Math.sin(t * 53) + Math.sin(t * 79) * 0.5, Math.sin(t * 47)).multiplyScalar(k));
  cam.lookAt(camCur.l);
  cam.rotateZ(Math.sin(t * 37) * k * 0.08);
  fovKick *= Math.exp(-dt * 10);
  cam.fov = camCur.f + fovKick; cam.updateProjectionMatrix();
  sky.position.copy(cam.position);
}

// ---------------------------------------------------------------- cinematics
const WORDS = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN'];
// [azimuth from the target, elevation, distance, fov] for each of the eleven blows.
const SHOTS = [[150, 10, 3.2, 42], [-35, 7, 2.5, 50], [80, 24, 3.0, 38], [-125, 4, 2.3, 52], [15, 32, 3.6, 34], [205, 9, 2.2, 54], [-70, 16, 2.7, 46], [115, 3, 2.0, 58], [-5, 42, 4.2, 32], [245, 13, 2.3, 52], [180, 3, 3.2, 48]];
let cine = null;
const countEl = $('#count'), capEl = $('#cap'), marksEl = $('#marks');
function caption(text, secs) {
  capEl.textContent = text; capEl.classList.add('on');
  clearTimeout(caption.t); caption.t = setTimeout(() => capEl.classList.remove('on'), secs * 1000);
}
function tryEleven() {
  if (fury < 100) { tallyEl.classList.remove('nudge'); void tallyEl.offsetWidth; tallyEl.classList.add('nudge'); return; }
  const f = nearestFoe(player, 6);
  if (!f) { caption('No one close enough.', 1.2); return; }
  if (token === f) token = null;
  f.state = 'held'; f.rig.tele.value = 0;
  // Everyone else gives the duel room, so the close-ups stay clear.
  for (const o of foes) {
    if (o === f || o.state === 'gone') continue;
    const dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z, d = Math.hypot(dx, dz) || 1;
    if (d < 5) { o.pos.x = f.pos.x + dx / d * 5; o.pos.z = f.pos.z + dz / d * 5; }
    if (o.state === 'wind' || o.state === 'swing') { o.state = 'approach'; o.rig.tele.value = 0; }
    o.cool = 2.5;
  }
  player.state = 'eleven';
  cine = { kind: 'eleven', f, i: -1, t: 0, d: 0, base: Math.atan2(player.pos.x - f.pos.x, player.pos.z - f.pos.z), struck: false, start: player.pos.clone() };
  marksEl.innerHTML = ''; document.body.classList.add('cine');
  post.uniforms.uVig.value = 0.95;
  caption('The doors stood open eleven seconds.', 2.6);
  nextBlow();
}
function nextBlow() {
  const c = cine; c.i++; c.t = 0; c.struck = false;
  const f = c.f, fy = groundY(f.pos);
  if (c.i >= 11) {
    c.kind = 'finish'; c.d = 2.2;
    if (S.impact === 'on') impactT = 0.12; else flash = 0.5;
    timeScale = 0.35;
    f.state = 'down'; f.st = 0; f.hp = 0; f.anim.play('down', { restart: true });
    const look = new V3(f.pos.x, fy + 0.7, f.pos.z), a = c.base + 200 * D2R;
    setShot(new V3(f.pos.x + Math.sin(a) * 6, fy + 1.0, f.pos.z + Math.cos(a) * 6), look, 40, new V3(f.pos.x + Math.sin(a) * 7.5, fy + 3.2, f.pos.z + Math.cos(a) * 7.5), look.clone(), 36, 2.2);
    return;
  }
  c.d = 0.62 - c.i * 0.047;
  trail.clear();
  const th = c.base + c.i * 2.4;
  player.pos.set(f.pos.x + Math.sin(th) * 1.2, 0, f.pos.z + Math.cos(th) * 1.2);
  player.face = Math.atan2(f.pos.x - player.pos.x, f.pos.z - player.pos.z);
  const clip = ['atk1', 'atk2', 'atk3', 'thrust'][c.i % 4];
  player.anim.play(clip, { restart: true, speed: Math.max(1, (CLIPS[clip].on + 0.12) / (c.d * 0.45)) });
  const [az, el, d0, fov] = SHOTS[c.i], dist = d0 * 1.35;
  const look = new V3((f.pos.x + player.pos.x) / 2, fy + 1.05, (f.pos.z + player.pos.z) / 2);
  const a = c.base + az * D2R, e = el * D2R;
  const off = d => new V3(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d);
  setShot(look.clone().add(off(dist)), look, fov, look.clone().add(off(dist * 0.86)), look.clone(), fov - 3, c.d);
}
function updateCine(dt) {
  const c = cine;
  if (c.kind === 'intro') {
    c.t += dt;
    if (c.t > c.d) endIntro();
    return;
  }
  if (c.kind === 'inspect') {
    // A slow orbit round Kael at eye level, then a push-in on the face.
    c.t += dt;
    // One slow turn round him that settles on a three-quarter view of his face.
    const p = player.pos, gy = groundY(p), e = sm(0, 8, c.t), a = player.face + 0.45 + (1 - e) * Math.PI * 1.7;
    const close = sm(7, 10, c.t), d = lerp(2.7, 1.15, close), y = lerp(1.25, 1.72, close);
    const look = new V3(p.x, gy + y, p.z), pos = new V3(p.x + Math.sin(a) * d, gy + y + 0.12, p.z + Math.cos(a) * d);
    shot = { p0: pos, l0: look, f0: 34, p1: pos, l1: look, f1: 34, d: 1, t: 1 };
    if (c.t > 13 || latch.strike || latch.dodge || latch.eleven) { latch.strike = latch.dodge = latch.eleven = false; endInspect(); }
    return;
  }
  c.t += dt;
  if (c.kind === 'eleven') {
    if (!c.struck && c.t > c.d * 0.42) {
      c.struck = true;
      const f = c.f, fy = groundY(f.pos);
      f.anim.play('hurt', { restart: true });
      f.pos.x += Math.sin(player.face) * 0.06; f.pos.z += Math.cos(player.face) * 0.06;
      spark.burst(new V3(f.pos.x, fy + 1.15, f.pos.z), 12 + c.i * 2, 4 + c.i * 0.3);
      stopT = 0.045 + c.i * 0.004; trauma = Math.min(1, trauma + 0.35);
      countEl.textContent = WORDS[c.i]; countEl.classList.remove('pop'); void countEl.offsetWidth; countEl.classList.add('pop');
      countEl.classList.toggle('last', c.i === 10);
      const m = document.createElement('i'); if (c.i % 5 === 4) m.className = 'x'; marksEl.appendChild(m);
      if (c.i === 10 && S.impact === 'on') impactT = 0.06;
    }
    if (c.t >= c.d) nextBlow();
  } else if (c.kind === 'finish') {
    if (c.t >= c.d) {
      timeScale = 1; cine = null; fury = 0; player.state = 'idle'; player.anim.play('idle', { restart: true });
      document.body.classList.remove('cine'); post.uniforms.uVig.value = 0.55;
      countEl.classList.remove('pop', 'last'); countEl.textContent = '';
      setTimeout(() => { if (!cine) marksEl.innerHTML = ''; }, 600);
      blendHome(0.7);
    }
  }
}
function startIntro() {
  const fy = groundY(player.pos);
  cine = { kind: 'intro', t: 0, d: 3.6 };
  document.body.classList.add('cine', 'intro');
  setShot(new V3(7, fy + 0.9, 8), new V3(-4, 5.5, -14), 52, isoPose(new V3(player.pos.x, fy + 0.9, player.pos.z)).p, new V3(player.pos.x, fy + 0.9, player.pos.z), ISO.fov, 3.6);
  shot.lockHold = true;
}
function endIntro() {
  if (!cine || cine.kind !== 'intro') return;
  cine = null; document.body.classList.remove('cine', 'intro'); blendHome(0.35);
}
function skipIntro() { if (cine && cine.kind === 'intro' && cine.t > 0.25) endIntro(); }
function startInspect() {
  if (cine && cine.kind === 'intro') { cine = null; } else if (cine) return;
  player.state = 'idle'; player.anim.play('idle', { restart: true });
  cine = { kind: 'inspect', t: 0, base: player.face + 0.4 };
  document.body.classList.add('cine');
  caption('Kael. Gilded, not majestic.', 2.6);
}
function endInspect() { cine = null; document.body.classList.remove('cine'); blendHome(0.6); }

// ---------------------------------------------------------------- per-frame
function poseFighter(F, dt, sampleTrail) {
  const r = F.rig, gy = groundY(F.pos);
  r.root.position.set(F.pos.x, gy, F.pos.z); r.root.rotation.y = F.face;
  if (sampleTrail) {
    applyPose(r, F.anim.sample(false));
    r.root.updateMatrixWorld(true);
    r.j.tip.getWorldPosition(tipW); r.j.base.getWorldPosition(baseW);
  }
  const p = F.anim.sample(S.anim === 'twos');
  applyPose(r, p); F.anim.cur = p;
  r.blob.position.set(F.pos.x, Math.max(gy, WATER_Y) + 0.03, F.pos.z);
  if (r.capeS) {
    const s = r.capeS, speed = F.state === 'run' ? 1 : F.state === 'dodge' ? 1.5 : F.state === 'attack' || F.state === 'eleven' ? 0.75 : 0;
    const target = 0.08 + speed * 0.9 + Math.sin(U.uTime.value * 2.3) * 0.04;
    s.v += ((target - s.a) * 60 - s.v * 8) * dt; s.a += s.v * dt;
    r.swing.value = s.a;
  }
}
function inBlade(F) {
  const c = CLIPS[F.anim.name];
  return c && c.on != null && F.anim.t >= c.on - 0.06 && F.anim.t <= c.off + 0.05;
}

let last = performance.now(), prevNow = last, fpsT = 0, fpsN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  fpsT += dt; fpsN++; if (fpsT > 0.5) { $('#fps').textContent = Math.round(fpsN / fpsT) + ' fps'; fpsT = 0; fpsN = 0; }
  U.uTime.value += dt;
  const mv = moveInput();
  let sim = dt * timeScale;
  if (stopT > 0) { stopT -= dt; sim = 0; }

  if (cine) updateCine(cine.kind === 'eleven' ? sim : Math.min(0.1, (now - prevNow) / 1000));
  if (cine && cine.kind === 'inspect') for (const f of foes) if (f.state !== 'down' && f.state !== 'gone') { f.cool = 2; if (f.state === 'wind' || f.state === 'swing') { f.state = 'approach'; f.rig.tele.value = 0; token = null; } }
  prevNow = now;
  if (sim > 0) {
    if (!cine) updatePlayer(sim, mv);
    else latch.strike = latch.dodge = latch.eleven = false;
    for (const f of foes) if (!(cine && cine.kind !== 'intro') || f.state === 'down') updateFoe(f, sim);
    player.anim.tick(cine && cine.kind === 'eleven' ? dt : sim);
    for (const f of foes) f.anim.tick(sim);
  }
  // Fighters
  const trailOn = inBlade(player);
  poseFighter(player, sim, trailOn);
  if (trailOn && sim > 0) trail.push(baseW, tipW);
  for (const f of foes) { f.rig.root.visible = f.rig.blob.visible = f.state !== 'gone'; poseFighter(f, sim, false); }
  const fv = player.state === 'eleven' ? 1 : (fury / 100) * 0.8 + (fury >= 100 ? 0.2 + 0.15 * Math.sin(U.uTime.value * 7) : 0);
  player.rig.fury.value = fv;
  // The Assayer, watching from the air over the river.
  const t = U.uTime.value;
  assayer.position.set(-5 + Math.sin(t * 0.21) * 2.5, 5.6 + Math.sin(t * 1.3) * 0.2, riverZ(-5) - 1);
  assayer.rotation.y = Math.atan2(player.pos.x - assayer.position.x, player.pos.z - assayer.position.z);
  spark.tick(sim); trail.tick(sim);
  updateCamera(dt);
  drawFury();

  impactT -= dt; flash = Math.max(0, flash - dt * 3);
  post.uniforms.uImpact.value = impactT > 0 ? 1 : 0;
  post.uniforms.uFlash.value = flash * 0.5;
  post.uniforms.uBloom.value = S.bloom === 'on' ? 1 : 0;
  post.uniforms.uMode.value = { assay: 0, flashback: 1, spire: 2 }[S.look];

  renderer.setRenderTarget(rt); renderer.render(scene, cam);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
}

// ---------------------------------------------------------------- panel
const panel = $('#panel');
function togglePanel(force) { const open = force ?? !panel.classList.contains('open'); panel.classList.toggle('open', open); $('#lookBtn').setAttribute('aria-expanded', open); }
$('#lookBtn').addEventListener('click', () => togglePanel());
$('#closeP').addEventListener('click', () => togglePanel(false));
function apply() {
  for (const el of panel.querySelectorAll('[data-k]')) el.setAttribute('aria-pressed', S[el.dataset.k] === el.dataset.v);
  outlines.set(S.outlines === 'on');
  player.rig.setGloves(S.gloves === 'on');
  U.uGrime.value = S.look === 'spire' ? 0 : S.grime;
  $('#lookNote').textContent = {
    assay: 'The Assay: gilt and mud in daylight. Where the runs happen.',
    flashback: 'Cinderwell flashback: chalk on soot, ember for fire. Used for memory cut-ins.',
    spire: 'The Spire: clean, cold, gold kept. The clerk’s desk between runs.',
  }[S.look];
}
panel.addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (!b) return;
  b.blur();
  const k = b.dataset.k, before = S[k]; S[k] = b.dataset.v;
  if (k === 'quality' && before !== S.quality) makeTarget();
  apply();
});
$('#grimeR').addEventListener('input', e => { S.grime = +e.target.value; $('#grimeV').textContent = Math.round(S.grime * 100) + '%'; apply(); });
$('#furyR').addEventListener('input', e => { fury = +e.target.value; });
$('#introB').addEventListener('click', () => { togglePanel(false); if (!cine) startIntro(); });
$('#fillB').addEventListener('click', () => { fury = 100; });
$('#kaelB').addEventListener('click', () => { togglePanel(false); startInspect(); });
addEventListener('resize', resize);

// ---------------------------------------------------------------- go
makeTarget();
apply();
if (!isTouch && innerWidth > 900) togglePanel(true);
$('#hintK').hidden = isTouch;
focus.set(player.pos.x, groundY(player.pos) + 0.9, player.pos.z);
startIntro();
caption('The Assay. A ford in the valley.', 3.2);
requestAnimationFrame(t => { last = t; frame(t); });
$('#boot').remove();
