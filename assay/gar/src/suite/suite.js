// GAR Character Suite: the bench where characters are judged and refined.
// Inspect one character in motion; line them all up; tune a face live; load the scene until it breaks.
// Every bench shares the same lights and render modes, so a judgement made in one holds in the others.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { makeRenderer, skyMaterial, tick } from '../render/stage.js';
import { GLOBAL } from '../render/materials.js';
import { buildCharacter, buildHead } from '../char/builder.js';
import { CHARACTERS as MAIN, CLERK } from '../char/defs.js';
import { BEFORE, RING_CAST } from '../char/before.js';
import { Animator } from '../anim/animator.js';
import { Fighter } from '../game/fighter.js';
import { resolve, feedback, HookLine, hooked } from '../game/combat.js';
import { FX } from '../game/fx.js';

const Q = new URLSearchParams(location.search);
// ?cast=before: the people from before the Spire (the memories) instead of the Assay's
const CHARACTERS = Q.get('cast') === 'before' ? BEFORE : Q.get('cast') === 'ring' ? { clerk: CLERK, ...RING_CAST } : MAIN;
if (Q.get('noshape')) globalThis.NOSHAPE = 1;
if (Q.get('shot')) document.body.classList.add('shot');
const renderer = makeRenderer();
renderer.setScissorTest(false);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.01, 800);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
const gameCam = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 400);
const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); Object.assign(e, attrs); if (html) e.innerHTML = html; return e; };

// ------------------------------------------------------------------ persistence (overrides survive a reload)
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const S = {
  tab: Q.get('tab') || 'inspect', key: Q.get('c') || Object.keys(CHARACTERS)[0], light: Q.get('light') || 'ford', render: Q.get('render') || 'lit',
  over: store.get('gar.over', {}), slow: 1, paused: false, inset: Q.get('inset') !== '0', cache: {}, lineup: [], clones: [],
};
const deep = (a, b) => { if (!b) return a; const o = Array.isArray(a) ? [...a] : { ...a }; for (const k in b) o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a?.[k] && typeof a[k] === 'object') ? deep(a[k], b[k]) : b[k]; return o; };
const defOf = (key) => deep(CHARACTERS[key], S.over[key]);

// ------------------------------------------------------------------ stage: backdrop, floor, rulers
const stage = new THREE.Group(); scene.add(stage);
const floor = new THREE.Mesh(new THREE.CircleGeometry(90, 96), new THREE.MeshStandardMaterial({ color: '#77736b', roughness: 0.95 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; stage.add(floor);
// the stage floor: packed river gravel, mottled and pebbled, so a figure stands on ground and not on a colour
{
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#d2d2d2'; g.fillRect(0, 0, 1024, 1024);
  const blot = (n, r0, r1, a, lo, hi) => { for (let i = 0; i < n; i++) {
    const x = rnd() * 1024, y = rnd() * 1024, r = r0 + rnd() * (r1 - r0), v = Math.round(lo + rnd() * (hi - lo));
    for (const [ox, oy] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, `rgba(${v},${v},${v},${a})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
    } } };
  blot(60, 90, 260, 0.35, 150, 255); blot(500, 10, 40, 0.3, 140, 250);
  // pebbles: a pale top and a dark foot
  for (let i = 0; i < 520; i++) {
    const x = rnd() * 1024, y = rnd() * 1024, rx = 2 + rnd() * 6, ry = rx * (0.6 + rnd() * 0.4), an = rnd() * 3.14, v = Math.round(188 + rnd() * 50);
    g.fillStyle = 'rgba(90,90,90,0.3)'; g.beginPath(); g.ellipse(x + 1, y + 1.5, rx, ry, an, 0, 6.3); g.fill();
    g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(x, y, rx, ry, an, 0, 6.3); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(50, 50); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  floor.material.map = t;
}
// a cyclorama: a soft vertical gradient on a dome, so the figure reads against something even
const cycMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: { uTop: { value: new THREE.Color('#5a5c60') }, uBot: { value: new THREE.Color('#9a968e') } },
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }',
  fragmentShader: 'varying vec3 vP; uniform vec3 uTop, uBot; void main(){ float h = normalize(vP).y; gl_FragColor = vec4(mix(uBot, uTop, smoothstep(-0.05, 0.5, h)), 1.0); }',
});
const cyc = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), cycMat); cyc.frustumCulled = false;

// ------------------------------------------------------------------ lighting presets
const pmrem = new THREE.PMREMGenerator(renderer);
const ENV = {
  room: pmrem.fromScene(new RoomEnvironment(), 0.04).texture,
  sky: (() => { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), skyMaterial(new THREE.Vector3(0.55, 0.78, 0.42)))); return pmrem.fromScene(s, 0.02).texture; })(),
};
const rig = new THREE.Group(); scene.add(rig);
let flicker = null;
const dl = (color, I, pos, shadow) => {
  const l = new THREE.DirectionalLight(color, I); l.position.set(...pos);
  if (shadow) { l.castShadow = true; const c = l.shadow.camera; c.left = c.bottom = -2.4; c.right = c.top = 2.4; c.near = 0.5; c.far = 40; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0002; l.shadow.normalBias = 0.015; }
  rig.add(l, l.target); return l;
};
const LIGHTS = {
  studio: { name: 'Studio', set() { // three-point: warm key, cool fill, hard rim
    dl('#fff0de', 3.0, [-2.2, 3.4, 3.0], true); dl('#c8d8ff', 0.75, [3, 1.6, 2.4]); dl('#ffffff', 3.2, [1.8, 2.6, -3.2]);
    rig.add(new THREE.HemisphereLight('#e8ecf2', '#5d5850', 0.25)); return { env: ENV.room, envI: 0.1, bg: 'cyc', top: '#55575b', bot: '#93908a' }; } },
  ford: { name: 'Ford day', set() { // the slice's daylight: sun from over the camera's shoulder, sky fill
    dl('#fff1da', 3.2, [3.3, 4.7, 2.5], true); rig.add(new THREE.HemisphereLight('#d6dbe0', '#6b6446', 0.15)); return { env: ENV.sky, envI: 0.4, bg: 'sky' }; } },
  overcast: { name: 'Overcast', set() {
    dl('#eef1f4', 0.9, [0.6, 5, 1.2], true); rig.add(new THREE.HemisphereLight('#d9dee4', '#5e5a50', 1.1)); return { env: ENV.sky, envI: 0.75, bg: 'cyc', top: '#a7adb3', bot: '#8b8a85' }; } },
  golden: { name: 'Golden hour', set() {
    dl('#ffb46b', 3.4, [-4, 1.3, 1.6], true); dl('#7f9cd8', 0.6, [3, 2, -1]); rig.add(new THREE.HemisphereLight('#8fa6cc', '#5a4632', 0.3)); return { env: ENV.sky, envI: 0.3, bg: 'cyc', top: '#435a7a', bot: '#c08a5a' }; } },
  fire: { name: 'Campfire', set() {
    const p = new THREE.PointLight('#ff8a3c', 9, 9, 1.6); p.position.set(0.6, 0.35, 1.2); p.castShadow = true; p.shadow.mapSize.set(1024, 1024); rig.add(p); flicker = p;
    dl('#5d74b0', 0.45, [-2, 3, -2]); rig.add(new THREE.HemisphereLight('#26324d', '#140e0a', 0.35)); return { env: ENV.room, envI: 0.006, bg: 'cyc', top: '#0b0f18', bot: '#1d140e' }; } },
  rim: { name: 'Rim only', set() { // silhouette edges and the gilt's catch-lights, nothing else
    dl('#ffffff', 4.5, [0.6, 2.6, -3.5]); dl('#ffffff', 2.5, [-2.4, 1.8, -2.5]); rig.add(new THREE.HemisphereLight('#20242c', '#0a0a0a', 0.2)); return { env: ENV.room, envI: 0.008, bg: 'cyc', top: '#0d0e10', bot: '#18191b' }; } },
};
function setLight(name) {
  S.light = name; flicker = null;
  for (const c of [...rig.children]) { rig.remove(c); c.dispose?.(); }
  const r = LIGHTS[name].set();
  scene.environment = r.env; scene.environmentIntensity = r.envI;
  scene.remove(cyc); scene.remove(sky);
  if (r.bg === 'sky') scene.add(sky); else { cycMat.uniforms.uTop.value.set(r.top); cycMat.uniforms.uBot.value.set(r.bot); scene.add(cyc); }
  floor.material.color.set(name === 'fire' || name === 'rim' ? '#3a3631' : name === 'ford' ? '#8d866c' : '#928c82');
  // daylight has air in it: the ground goes off into haze instead of meeting the sky in a hard line
  scene.fog = name === 'ford' ? new THREE.Fog('#b4c4cc', 12, 70) : null;
  document.querySelectorAll('[data-light]').forEach(b => b.classList.toggle('on', b.dataset.light === name));
  applyRender();
}
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMaterial(new THREE.Vector3(0.55, 0.78, 0.42))); sky.frustumCulled = false;

// ------------------------------------------------------------------ render modes
const OVR = {
  clay: new THREE.MeshStandardMaterial({ color: '#b9b3a8', roughness: 0.6, metalness: 0 }),
  sil: new THREE.MeshBasicMaterial({ color: '#000000' }),
  normal: new THREE.MeshNormalMaterial(),
};
const ID = { skin: '#e3a27f', lip: '#c2575a', cloth: '#6a4bb0', plate: '#f2efe6', gilt: '#e0b030', bronze: '#a1632c', steel: '#9fb5c8', leather: '#6b4a2e', boot: '#3b2a20', glove: '#4d3424', hair: '#e8d24a', dark: '#111111' };
const idCache = {};
const idMat = (m) => { const k = m.userData?.kind || 'dark'; return idCache[k] || (idCache[k] = new THREE.MeshBasicMaterial({ color: ID[k] || '#ff00ff', side: THREE.DoubleSide })); };
const RENDERS = { lit: 'Lit', clay: 'Clay', sil: 'Silhouette', value: 'Value', normal: 'Normals', ids: 'Material IDs' };
let swapped = [];
function applyRender() {
  const r = S.render;
  for (const [o, m] of swapped) o.material = m; swapped = [];
  scene.overrideMaterial = OVR[r] || null;
  renderer.domElement.style.filter = r === 'value' ? 'grayscale(1) contrast(1.15)' : '';
  if (r === 'ids') scene.traverse(o => { if ((o.isMesh || o.isSkinnedMesh) && o !== floor && o !== cyc && o !== sky) { swapped.push([o, o.material]); o.material = Array.isArray(o.material) ? o.material.map(idMat) : idMat(o.material); } });
  const flat = { sil: '#ffffff', clay: '#2d2e31', normal: '#202124', ids: '#202124' }[r];
  if (flat) { scene.remove(cyc, sky); scene.background = new THREE.Color(flat); floor.visible = r !== 'sil' && r !== 'ids'; }
  else { scene.background = null; floor.visible = true; if (!cyc.parent && !sky.parent) setLightBg(); }
  document.querySelectorAll('[data-render]').forEach(b => b.classList.toggle('on', b.dataset.render === r));
}
function setLightBg() { if (S.light === 'ford') scene.add(sky); else scene.add(cyc); }

// ------------------------------------------------------------------ the subjects
const subj = new THREE.Group(); scene.add(subj);
const status = (t) => ($('#status').textContent = t || '');
const later = (f) => new Promise(r => setTimeout(() => r(f()), 30));
function clearSubjects() {
  for (const c of S.lineup) c.anim?.cape?.dispose();
  if (S.duel) { for (const f of [S.duel.K, S.duel.V]) { f.anim.cape?.dispose(); f.trail.on = false; } S.duel.line.line.visible = S.duel.line.claw.visible = false; S.duel = null; }
  for (const o of [...subj.children]) subj.remove(o);
  S.lineup = []; S.clones = []; S.cur = null; S.head = null;
  if (S.skel) { scene.remove(S.skel); S.skel = null; }
  if (S.dbg) { scene.remove(S.dbg); S.dbg = null; }
}
// Build (or fetch from cache) a full character with its animator.
function floor0() { floor.position.y = 0; }
async function getChar(key, { fresh = false, q = 1 } = {}) {
  const id = key + '@' + q;
  if (!fresh && S.cache[id]) return S.cache[id];
  status(`BUILDING ${key}…`);
  const c = await later(() => buildCharacter(defOf(key), { quality: q }));
  status('');
  const prev = S.cache[id]; if (prev) prev.anim?.cape?.dispose();
  S.cache[id] = { c, anim: null, key };
  return S.cache[id];
}
function attach(entry, x = 0) {
  const { c } = entry;
  c.root.position.set(x, 0, 0); c.root.rotation.set(0, 0, 0);
  subj.add(c.root);
  if (!entry.anim) entry.anim = new Animator(c, { scene });
  else if (entry.anim.cape && !entry.anim.cape.mesh?.parent) entry.anim = new Animator(c, { scene });
  entry.anim.cape?.teleport();
  return entry;
}

// ------------------------------------------------------------------ benches
const BENCH = {};
BENCH.inspect = {
  async enter() {
    clearSubjects(); floor0();
    const e = attach(await getChar(S.key));
    S.cur = e; S.lineup = [e];
    frame3('full');
    perfNote(`${e.c.def.name} · ${e.c.info.tris.toLocaleString()} tris · built ${e.c.info.ms} ms`);
    applyRender();
  },
  panel() {
    const names = Object.keys(CHARACTERS);
    const clips = Object.keys(S.cur?.anim?.moves || {});
    return `
      <h2>Character</h2><select id="ch">${names.map(k => `<option ${k === S.key ? 'selected' : ''}>${k}</option>`).join('')}</select>
      <h2>Camera</h2><div class="row">${Object.keys(VIEWS).map(v => `<button class="b" data-view="${v}">${v}</button>`).join('')}</div>
      <div class="row"><button class="b" id="spin">turntable</button><button class="b" id="ins">game inset</button></div>
      <h2>Overlays</h2><div class="row"><button class="b" id="wire">wireframe</button><button class="b" id="skel">skeleton</button><button class="b" id="cols">cape colliders</button><button class="b" id="socks">sockets</button></div>
      <h2>Motion</h2>
      <div class="row"><button class="b" id="pause">${S.paused ? 'play' : 'pause'}</button><button class="b" id="back1">◀ 1f</button><button class="b" id="fwd1">1f ▶</button></div>
      ${slider('slow', 'Slow motion', 0.05, 1, 0.05, S.slow)}
      ${slider('run', 'Run speed m/s', 0, 6, 0.1, S.cur?.anim?.speed ?? 0)}
      ${slider('effort', 'Fatigue', 0, 1, 0.05, S.cur?.anim?.effort ?? 0)}
      <div class="row">${clips.map(n => `<button class="b" data-clip="${n}">${n}</button>`).join('')}</div>
      ${slider('scrub', 'Scrub clip', 0, 1, 0.005, 0)}
      <h2>Extreme poses</h2><div class="row">${POSES.map((p, i) => `<button class="b" data-pose="${i}">${p[0]}</button>`).join('')}</div>
      <h2>Look</h2>${slider('paint', 'painted light', 0, 1.5, 0.05, GLOBAL.uPaint.value)}${slider('rimI', 'sky rim', 0, 2, 0.05, S.rimI ?? 1)}
      <h2>Deterioration</h2>${WEAR.map(k => slider('w_' + k, k.slice(1), 0, 1, 0.01, S.cur?.c.wear[k].value ?? 0)).join('')}
      <div class="row"><button class="b" id="clean">clean</button><button class="b" id="crossed">crossed the river</button><button class="b" id="mauled">after a hard fight</button></div>
      <h2>Definition</h2>${defEditor(S.key, 'build')}
      <div class="row"><button class="b" id="rebuild">rebuild</button></div>`;
  },
};
BENCH.lineup = {
  async enter() {
    clearSubjects(); floor0();
    const keys = Object.keys(CHARACTERS), gap = 1.05;
    for (let i = 0; i < keys.length; i++) {
      const e = attach(await getChar(keys[i], { q: 0.75 }), (i - (keys.length - 1) / 2) * gap);
      S.lineup.push(e);
    }
    S.cur = S.lineup[0];
    camera.position.set(0, 1.25, 7.6); controls.target.set(0, 0.95, 0); controls.update();
    perfNote(`${keys.length} characters · ${S.lineup.reduce((s, e) => s + e.c.info.tris, 0).toLocaleString()} tris`);
    applyRender();
  },
  panel() {
    return `<h2>Lineup</h2><p class="hint">Every definition at 0.75 quality, a metre apart, on the same ground. Judge silhouette, height and read at distance; flip to Silhouette and Value.</p>
      <div class="row"><button class="b" data-pose-all="guard">guard</button><button class="b" data-pose-all="salute">salute</button><button class="b" data-pose-all="heavy">heavy</button><button class="b" data-pose-all="kick">kick</button></div>
      <div class="row"><button class="b" id="ins">game inset</button><button class="b" id="rulerBtn">height ruler</button></div>`;
  },
};
BENCH.face = {
  async enter() {
    clearSubjects();
    await this.build();
    fview('front');
    applyRender();
  },
  async build() {
    status('SCULPTING FACE…');
    const h = await later(() => buildHead(defOf(S.key)));
    status('');
    if (S.head) subj.remove(S.head.root);
    S.head = h; h.root.position.set(0, 0, 0); subj.add(h.root); floor.position.y = -0.32;
    perfNote(`${h.def.name} · head ${h.info.tris.toLocaleString()} tris · built ${h.info.ms} ms`);
    applyRender();
  },
  panel() {
    return `<h2>Face bench</h2><select id="ch">${Object.keys(CHARACTERS).map(k => `<option ${k === S.key ? 'selected' : ''}>${k}</option>`).join('')}</select>
      <div class="row">${['front', 'threeq', 'profile', 'under', 'top', 'back'].map(v => `<button class="b" data-fview="${v}">${v}</button>`).join('')}</div>
      <div class="row"><button class="b" id="spin">turntable</button><button class="b" id="look">eyes follow camera</button></div>
      <p class="hint">Sliders re-sculpt the head in about a second. Copy the result into defs.js when it is right.</p>
      ${defEditor(S.key, 'face')}`;
  },
};
BENCH.stress = {
  async enter() {
    clearSubjects(); floor0();
    const e = attach(await getChar(S.key));
    S.cur = e; S.lineup = [e];
    this.spawn(S.stressN ?? 8);
    camera.position.set(0, 9, 14); controls.target.set(0, 0.8, 0); controls.update();
    applyRender();
  },
  spawn(n) {
    S.stressN = n;
    for (const c of S.clones) subj.remove(c);
    S.clones = [];
    const src = S.cur.c.root, per = Math.ceil(Math.sqrt(n + 1));
    for (let i = 0; i < n; i++) {
      const cl = SkeletonUtils.clone(src); const gx = (i + 1) % per, gz = Math.floor((i + 1) / per);
      cl.position.set((gx - (per - 1) / 2) * 1.6, 0, (gz - (per - 1) / 2) * 1.6); cl.rotation.y = i * 0.7;
      // pose follows the source each frame: render cost is what is being measured
      cl.userData.bones = []; cl.traverse(o => { if (o.isBone) cl.userData.bones.push(o); });
      subj.add(cl); S.clones.push(cl);
    }
    src.position.set(-(per - 1) / 2 * 1.6, 0, -(per - 1) / 2 * 1.6);
    S.srcBones = []; src.traverse(o => { if (o.isBone) S.srcBones.push(o); });
    perfNote(`${n + 1} × ${S.cur.c.def.name} (clones share geometry; cape on the original only)`);
  },
  panel() {
    return `<h2>Stress test</h2><p class="hint">Clones share geometry and materials and copy the original's pose each frame. Watch frame time and draw calls in the corner.</p>
      ${slider('stress', 'Copies', 0, 48, 1, S.stressN ?? 8)}
      <div class="row">${['chain1', 'heavy', 'dodge', 'ram'].map(n => `<button class="b" data-clip="${n}">${n}</button>`).join('')}</div>
      ${slider('run', 'Run speed m/s', 0, 6, 0.1, 0)}`;
  },
};

// The forms bench: Kael and Vant on flat ground with the game's own fighters and rules, no AI.
// Every move of the Turn and the Measure on a button, and the exchanges that define them as scripts.
const FLAT = { height: () => 0, waterDepth: () => 0, walkable: () => true, blockers: [], riverDist: () => 99, water: null };
let labFx = null;
const EXCH = {
  'the chain': (D) => [[0, () => D.K.act('chain1', { target: D.V })], [0.2, () => D.K.act('chain2', { target: D.V })], [0.4, () => D.K.act('chain3', { target: D.V })]],
  'the Turn': (D) => [[0, () => D.V.act('lunge', { target: D.K })], [0.3, () => D.K.act('parry')], [0.95, () => D.K.act('chain1', { target: D.V })], [1.15, () => D.K.act('chain2', { target: D.V })], [1.35, () => D.K.act('chain3', { target: D.V })]],
  'the answer': (D) => [[0, () => D.K.act('chain1', { target: D.V })], [0.04, () => D.V.act('parry')]],
  'answer, turned': (D) => [[0, () => D.K.act('chain1', { target: D.V })], [0.04, () => D.V.act('parry')], [0.3, () => D.K.act('parry')], [0.9, () => D.K.act('heavy', { target: D.V })]],
  'the clash': (D) => [[0, () => D.V.act('over', { target: D.K })], [0.26, () => D.K.act('chain1', { target: D.V })]],
  'the guard, broken': (D) => [[0, () => { D.V.guarding = true; D.K.act('chain1', { target: D.V }); }], [0.3, () => D.K.act('kick', { target: D.V })], [0.62, () => { D.V.guarding = false; D.K.act('chain1', { target: D.V }); }], [0.82, () => D.K.act('chain2', { target: D.V })], [1.02, () => D.K.act('chain3', { target: D.V })]],
  'the hook': (D) => [[0, () => { D.V.pos.set(0, 0, -4.2); D.V.place(); D.V.anim.replant(); }], [0.3, () => D.K.act('hook', { target: D.V })], [0.95, () => D.K.act('ram', { target: D.V })]],
  'three blows': (D) => [[0, () => D.V.act('lunge', { target: D.K })], [0.36, () => D.K.act('dodge', { dir: new THREE.Vector3(1, 0, -0.4).normalize() })], [1.1, () => D.V.act('cut', { target: D.K })], [2.2, () => D.V.act('over', { target: D.K })]],
  'to the knees': (D) => [[0, () => { D.V.hp = 4; D.K.act('chain1', { target: D.V }); }]],
  'off his feet': (D) => [[0, () => { D.V.hp = 4; D.K.act('heavy', { target: D.V }); }]],
  'Breach': (D) => [[0, () => { D.V.poise = 10; D.K.act('breach', { target: D.V }); }], [2.3, () => D.V.getUp()]],
};
BENCH.forms = {
  async enter() {
    clearSubjects(); floor0();
    const k = await getChar('KAEL', { q: 0.8 }), v = await getChar('VANT', { q: 0.8 });
    for (const e of [k, v]) { e.anim?.cape?.dispose(); e.anim = null; }
    if (!labFx) labFx = new FX(scene, { max: 400 });
    const K = new Fighter(k.c, { scene: subj, world: FLAT, fx: labFx, hp: 100, poise: 45, speed: 5.4, player: true });
    const V = new Fighter(v.c, { scene: subj, world: FLAT, fx: labFx, hp: 460, poise: 60, speed: 3.6, boss: true });
    K.trail = labFx.trail(k.c.sockets.blade, [1, 0.92, 0.75]); V.trail = labFx.trail(v.c.sockets.blade, [0.8, 0.95, 1]);
    S.duel = { K, V, line: S.line || (S.line = new HookLine(scene)), time: { hitstop: 0, slow: 0 }, script: [], clock: 0, last: '' };
    S.lineup = []; S.cur = { c: k.c, anim: K.anim, key: 'KAEL' };
    this.reset();
    camera.position.set(5.6, 1.7, 0.6); controls.target.set(0, 0.95, 0); controls.update();
    perfNote('The Turn against the Measure · the game\'s fighters and rules, no AI');
    applyRender();
  },
  reset() {
    const D = S.duel; if (!D) return;
    D.script = []; D.clock = 0; D.time.hitstop = D.time.slow = 0;
    for (const [f, z, face] of [[D.K, 1.3, Math.PI], [D.V, -1.3, 0]]) {
      f.hp = f.maxHp; f.poise = f.maxPoise; f.state = 'idle'; f.action = null; f.pull = null; f.orbit = null; f.guarding = false; f.riposte = 0; f.vel.set(0, 0, 0); f.move.set(0, 0);
      f.pos.set(0, 0, z); f.facing = face; f.place(); f.anim.stop(0.01); f.anim.prev = null; f.anim.replant(); f.update(1 / 60); f.anim.cape?.teleport();
    }
  },
  run(name) { this.reset(); const D = S.duel; D.script = EXCH[name](D).map(([t, f]) => [t + 0.25, f]); D.clock = 0; S.paused = false; },
  tick(dt) {
    const D = S.duel; if (!D || dt <= 0) return;
    const { K, V, time: T } = D;
    let ts = 1;
    if (T.hitstop > 0) { T.hitstop -= dt; ts = 0.03; } else if (T.slow > 0) { T.slow -= dt; ts = 0.3 + 0.7 * (1 - Math.min(1, T.slow / 0.4)); }
    D.clock += dt * ts;
    while (D.script.length && D.script[0][0] <= D.clock) D.script.shift()[1]();
    K.anim.look = V.headPos(); V.anim.look = K.headPos();
    for (const f of [K, V]) {
      if (f.composed() && f.alive()) f.faceTo(f === K ? V.pos : K.pos, 8, dt * ts);
      f.prevTip.copy(f.blade.tip.getWorldPosition(new THREE.Vector3()));
      f.update(dt, ts);
      const c = f.action?.clip;
      f.trail.on = f.state === 'action' && c && c.hit && f.action.t > c.hit[0] - 0.07 && f.action.t < c.hit[1] + 0.06 && (c.kind || 'blade') === 'blade';
    }
    const got = D.line.update(K, [V], FLAT); if (got) { hooked(K, got); T.hitstop = 0.06; D.last = 'hooked'; }
    const env = { fx: labFx, world: FLAT, cam: null, time: T, pop: (t) => { D.last = t; status(t); clearTimeout(D.st); D.st = setTimeout(() => status(''), 900); } };
    for (const [A, B] of [[K, V], [V, K]]) { const r = resolve(A, B, env); if (r) feedback(r, env); }
    labFx.update(dt * ts);
  },
  panel() {
    const D = S.duel, km = Object.entries(D?.K.anim.moves || {}), vm = Object.entries(D?.V.anim.moves || {});
    const btn = (who, list) => list.filter(([n, c]) => !['down', 'getup'].includes(n)).map(([n, c]) => `<button class="b" data-fm="${who}:${n}" title="${n}">${c.name === 'Fall' || c.name === 'Rise' ? n : c.name}</button>`).join('');
    return `<h2>Forms</h2><p class="hint">Kael fights the Turn, over Bank Hands. Vant fights the Measure. These are the game's own fighters: hits, parries, falls and the hook resolve exactly as they do at the Ford.</p>
      <h2>Exchanges</h2><div class="row">${Object.keys(EXCH).map(n => `<button class="b" data-ex="${n}">${n}</button>`).join('')}</div>
      <div class="row"><button class="b" id="freset">reset</button><button class="b" id="pause">${S.paused ? 'play' : 'pause'}</button><button class="b" id="fwd1">1f ▶</button><button class="b" id="vguard">Vant guards</button></div>
      ${slider('slow', 'Slow motion', 0.05, 1, 0.05, S.slow)}
      <h2>Kael · the Turn</h2><div class="row">${btn('K', km)}</div>
      <h2>Vant · the Measure</h2><div class="row">${btn('V', vm)}</div>
      <h2>Camera</h2><div class="row"><button class="b" data-fcam="side">side</button><button class="b" data-fcam="q">three-quarter</button><button class="b" data-fcam="game">game</button><button class="b" data-fcam="top">top</button></div>`;
  },
};
const FCAMS = { side: [[5.6, 1.7, 0.6], [0, 0.95, 0]], q: [[4.2, 2.6, 4.2], [0, 0.9, 0]], game: [[-1.5, 6.6, 6.9], [0, 0.7, 0]], top: [[0.01, 8.5, 0.6], [0, 0.6, 0]] };

// ------------------------------------------------------------------ cameras
const VIEWS = {
  full: [[0.9, 1.25, 3.7], [0, 0.98, 0]], front: [[0, 1.05, 3.8], [0, 0.95, 0]], q34: [[2.4, 2.3, 2.6], [0, 0.85, 0.2]],
  side: [[3.6, 1.1, 0], [0, 0.95, 0]], back: [[-0.6, 1.4, -3.4], [0, 1.0, 0]], face: 'head:0.04,0.03,0.5', face3q: 'head:-0.3,0.04,0.38',
  hands: [[0.3, 0.95, 1.0], [0, 0.92, 0]], ram: [[0.9, 1.15, 0.7], [0.4, 1.05, 0]], feet: [[0.6, 0.35, 1.4], [0, 0.12, 0]], game: 'game',
};
function frame3(name) {
  const v = VIEWS[name], c = S.cur?.c; if (!v || !c) return;
  if (v === 'game') { const p = gamePose(c.root.position); camera.position.copy(p.pos); controls.target.copy(p.tgt); controls.update(); return; }
  if (typeof v === 'string') {
    const [bone, o] = v.split(':'), off = o.split(',').map(Number), wp = c.bones[bone].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.07, 0.04));
    camera.position.set(wp.x + off[0], wp.y + off[1], wp.z + off[2]); controls.target.copy(wp); controls.update(); return;
  }
  const H = c.def.height / 1.86, o = c.root.position;
  camera.position.set(o.x + v[0][0], v[0][1] * H, o.z + v[0][2]); controls.target.set(o.x + v[1][0], v[1][1] * H, o.z + v[1][2]); controls.update();
}
const FVIEWS = { front: [0, 0.09, 0.82], threeq: [-0.46, 0.12, 0.66], profile: [0.82, 0.09, 0.03], under: [0.16, -0.22, 0.68], top: [0.12, 0.72, 0.42], back: [-0.28, 0.18, -0.76] };
function fview(n) { const v = FVIEWS[n]; camera.position.set(...v); controls.target.set(0, 0.08, 0.015); controls.update(); }
// the slice's fight camera, aimed at a point
function gamePose(at) {
  const yaw = -0.22, pitch = 0.72, dist = 9.4, tgt = at.clone().add(new THREE.Vector3(0, 0.7, 0));
  return { pos: tgt.clone().add(new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist)), tgt };
}

// ------------------------------------------------------------------ poses
const POSES = [
  ['cut, contact', 'chain1', 0.14], ['reverse cut', 'chain2', 0.123], ['leap', 'chain3', 0.15], ['overhead lands', 'chain3', 0.235], ['Wide Cut wound', 'heavy', 0.2], ['Wide Cut', 'heavy', 0.3],
  ['boot', 'kick', 0.155], ['ram fired', 'ram', 0.14], ['Breach', 'breach', 0.46], ['hook thrown', 'hook', 0.2], ['dash', 'dodge', 0.08], ['parry', 'parry', 0.08], ['thrust', 'lunge', 0.44], ['overhead', 'over', 0.56],
  ['knees', 'fallB', 0.4], ['on his back', 'fallB', 1.2], ['on his face', 'fallF', 1.12], ['thrown', 'thrown', 0.22],
];
function holdPose(entry, clip, t) {
  const a = entry.anim; if (!a?.moves[clip]) return;
  const act = a.play(clip, { hold: true, fade: 0.0001 }); act.speed = 0; act.t = Math.min(t, act.clip.len); a.prev = null; a.replant();
  a.update(0); entry.anim.cape?.teleport();
}

// ------------------------------------------------------------------ definition editor
const FACE_KEYS = [['eyeSize', 0.6, 1.8], ['eyeSpacing', 0.8, 1.2], ['eyeTilt', -12, 12], ['lidOpen', 0.3, 1], ['irisSize', 0.35, 0.8], ['jaw', 0.7, 1.3], ['chin', 0.6, 1.5], ['cheek', 0.6, 1.5], ['faceLen', 0.85, 1.2], ['narrow', 0.85, 1.15], ['nose', 0.6, 1.4], ['mouth', 0.7, 1.3], ['brow', -0.004, 0.004], ['browArch', 0, 2], ['browAngle', -1, 2.5], ['browThick', 0.5, 1.6], ['browAsym', -6, 6]];
const BUILD_KEYS = [['muscle', 0.8, 1.3], ['chest', 0.85, 1.2], ['waist', 0.8, 1.2], ['hipW', 0.85, 1.15], ['depth', 0.85, 1.15], ['thigh', 0.85, 1.2], ['calf', 0.8, 1.2], ['neckW', 0.8, 1.25], ['head', 0.85, 1.15], ['hand', 0.85, 1.15]];
const WEAR = ['uDirt', 'uMud', 'uMudLine', 'uWet', 'uWetLine', 'uSoot', 'uScratch', 'uDamage', 'uBlood', 'uFray'];
function slider(id, label, min, max, step, val) {
  return `<label class="r"><span title="${label}">${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output>${(+val).toFixed(step < 0.01 ? 3 : 2)}</output></label>`;
}
function defEditor(key, part) {
  const d = defOf(key), base = CHARACTERS[key];
  const keys = part === 'face' ? FACE_KEYS : BUILD_KEYS, src = part === 'face' ? d.face : d.build;
  const def0 = (k) => (k === 'irisSize' ? 0.55 : ['eyeTilt', 'brow', 'browAsym'].includes(k) ? 0 : k === 'lidOpen' ? 0.7 : 1);
  let h = keys.map(([k, lo, hi]) => slider(`d_${part}_${k}`, k, lo, hi, (hi - lo) / 200, src[k] ?? def0(k))).join('');
  if (part === 'face') {
    h += `<h2>Colour</h2>` + [['skin', d.skin], ['lip', d.lip || '#a8705c'], ['hair', d.hair.color], ['iris', d.face.iris || '#d9a43c'], ['browCol', d.face.browCol || d.hair.color]]
      .map(([k, v]) => `<label class="r"><span>${k}</span><input type="color" id="c_${k}" value="${new THREE.Color(v).getHexString().replace(/^/, '#')}"><output></output></label>`).join('');
  } else {
    h += `<h2>Palette</h2>` + Object.entries(d.palette).filter(([, v]) => typeof v === 'string').map(([k, v]) => `<label class="r"><span>${k}</span><input type="color" id="p_${k}" value="#${new THREE.Color(v).getHexString()}"><output></output></label>`).join('');
    h += slider('d_height', 'height m', 1.55, 2.1, 0.005, d.height);
  }
  h += `<h2>Overrides for ${key}</h2><textarea id="json" spellcheck="false">${JSON.stringify(S.over[key] || {}, null, 1)}</textarea>
    <div class="row"><button class="b" id="copy">copy</button><button class="b" id="apply">apply text</button><button class="b" id="reset">reset ${key}</button></div>`;
  void base;
  return h;
}
function setOver(path, v) {
  const o = S.over[S.key] || (S.over[S.key] = {});
  let t = o; for (let i = 0; i < path.length - 1; i++) t = t[path[i]] || (t[path[i]] = {});
  t[path[path.length - 1]] = v;
  store.set('gar.over', S.over);
  const j = $('#json'); if (j) j.value = JSON.stringify(S.over[S.key], null, 1);
}

// ------------------------------------------------------------------ UI
const side = el('div', { id: 'side', className: 'panel' }, `<div id="tabs">${['inspect', 'forms', 'lineup', 'face', 'stress'].map(t => `<button data-tab="${t}">${t.toUpperCase()}</button>`).join('')}</div><div id="body"></div>`);
document.body.appendChild(side);
const top = el('div', { id: 'top', className: 'panel' }, `<div class="grp"><span class="lbl">LIGHT</span>${Object.entries(LIGHTS).map(([k, v]) => `<button class="b" data-light="${k}">${v.name}</button>`).join('')}</div>
  <div class="grp"><span class="lbl">RENDER</span>${Object.entries(RENDERS).map(([k, v]) => `<button class="b" data-render="${k}">${v}</button>`).join('')}</div>
  <div class="grp"><span class="lbl">A/B</span><button class="b" id="snap">snapshot</button><button class="b" id="cmp">compare</button></div>`);
document.body.appendChild(top);
document.body.appendChild(el('div', { id: 'perf', className: 'panel' }));
document.body.appendChild(el('div', { id: 'status' }));
const inset = el('div', { id: 'inset' }, '<b>GAME CAMERA · 1:1</b>'); document.body.appendChild(inset);
const ab = el('div', { id: 'ab' }, '<img alt=""><i></i><em>A · snapshot</em>'); document.body.appendChild(ab);
const rulerEl = el('div', { id: 'ruler' }); document.body.appendChild(rulerEl);
let perfMsg = '';
const perfNote = (t) => (perfMsg = t);

function renderPanel() {
  $('#body').innerHTML = BENCH[S.tab].panel();
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  document.querySelectorAll('#body input[type=range]').forEach(i => i.addEventListener('input', () => { i.nextElementSibling.textContent = (+i.value).toFixed(+i.step < 0.01 ? 3 : 2); }));
  const on = (id, v) => $(id)?.classList.toggle('on', v);
  on('#spin', !!S.spin); on('#ins', S.inset); on('#wire', !!S.wire); on('#skel', !!S.skel); on('#cols', !!S.cols); on('#socks', !!S.socks); on("#rulerBtn", !!S.ruler); on('#look', !!S.look);
}
async function goto(tab) { S.tab = tab; $('#body').innerHTML = '<p class="hint">building…</p>'; await BENCH[tab].enter(); renderPanel(); }

let faceT = 0;
document.addEventListener('click', async (e) => {
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset;
  if (d.tab) return goto(d.tab);
  if (d.light) return setLight(d.light);
  if (d.render) { S.render = d.render; return applyRender(); }
  if (d.view) return frame3(d.view);
  if (d.fview) return fview(d.fview);
  if (d.ex) return BENCH.forms.run(d.ex);
  if (d.fcam) { const v = FCAMS[d.fcam]; camera.position.set(...v[0]); controls.target.set(...v[1]); controls.update(); return; }
  if (d.fm && S.duel) { const [who, n] = d.fm.split(':'), f = S.duel[who], o = S.duel[who === 'K' ? 'V' : 'K']; S.paused = false;
    if (n.startsWith('fall') || n === 'thrown') { f.fall(o.pos.clone().sub(f.pos).setY(0).normalize().multiplyScalar(n === 'fallF' ? -1 : 1), n === 'thrown', 4); if (n === 'fallF') { f.anim.play('fallF'); f.lying = 'front'; } }
    else if (n.startsWith('getup')) f.getUp();
    else if (['hit', 'stagger', 'turned'].includes(n)) { if (n === 'hit') f.takeHit({ from: o, dmg: 5, poise: 5, push: 3, kind: 'blade' }); else f.stagger(o.pos.clone().sub(f.pos).setY(0).normalize(), n === 'turned' ? 0 : 2.6, n); }
    else f.act(n, { target: o, force: true });
    return; }
  if (d.clip) { for (const en of S.lineup) { en.anim.play(d.clip); } S.paused = false; return; }
  if (d.pose) { const [, clip, tt] = POSES[+d.pose]; holdPose(S.cur, clip, tt); S.paused = true; renderPanel(); return; }
  if (d.poseAll) { for (const en of S.lineup) { if (d.poseAll === 'guard') { en.anim.stop(0.2); } else { const c = en.anim.moves[d.poseAll]; if (c) holdPose(en, d.poseAll, (c.hit ? c.hit[0] : c.len * 0.5)); } } S.paused = d.poseAll !== 'guard'; return; }
  switch (t.id) {
    case 'spin': S.spin = !S.spin; break;
    case 'freset': BENCH.forms.reset(); break;
    case 'vguard': if (S.duel) { S.duel.V.guarding = !S.duel.V.guarding; t.classList.toggle('on', S.duel.V.guarding); } return;
    case 'ins': S.inset = !S.inset; break;
    case 'wire': S.wire = !S.wire; scene.traverse(o => { if (o.material && o !== floor) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => (m.wireframe = S.wire)); }); break;
    case 'skel': if (S.skel) { scene.remove(S.skel); S.skel = null; } else if (S.cur) { S.skel = new THREE.SkeletonHelper(S.cur.c.root); scene.add(S.skel); } break;
    case 'cols': S.cols = !S.cols; break;
    case 'socks': S.socks = !S.socks; for (const sk of Object.values(S.cur?.c.sockets || {})) { if (!sk.userData.ax) { sk.userData.ax = new THREE.AxesHelper(0.08); (sk.isObject3D ? sk : sk.grip || sk.tip)?.add?.(sk.userData.ax); } sk.userData.ax.visible = S.socks; } break;
    case "rulerBtn": S.ruler = !S.ruler; break;
    case 'look': S.look = !S.look; break;
    case 'pause': S.paused = !S.paused; break;
    case 'back1': stepAll(-1 / 60); break;
    case 'fwd1': stepAll(1 / 60); break;
    case 'clean': setWear({ uDirt: 0.05, uMud: 0, uMudLine: 0, uWet: 0, uWetLine: 0, uSoot: 0, uScratch: 0.04, uDamage: 0, uBlood: 0, uFray: 0 }); break;
    case 'crossed': setWear({ uWet: 0.9, uWetLine: 0.55, uMud: 0.35, uMudLine: 0.25, uDirt: 0.2 }); break;
    case 'mauled': setWear({ uDirt: 0.55, uMud: 0.45, uMudLine: 0.35, uSoot: 0.3, uScratch: 0.6, uDamage: 0.5, uBlood: 0.6, uFray: 0.6, uWet: 0.3, uWetLine: 0.4 }); break;
    case 'rebuild': await rebuild(); break;
    case 'copy': try { await navigator.clipboard.writeText($('#json').value); t.textContent = 'copied'; } catch { $('#json').select(); t.textContent = 'select + copy'; } break;
    case 'apply': try { S.over[S.key] = JSON.parse($('#json').value || '{}'); store.set('gar.over', S.over); await rebuild(); } catch (err) { t.textContent = 'bad JSON'; } break;
    case 'reset': delete S.over[S.key]; store.set('gar.over', S.over); await rebuild(); break;
    case 'snap': snapshot(); break;
    case 'cmp': S.cmp = !S.cmp && !!S.snapURL; ab.style.display = S.cmp ? 'block' : 'none'; t.classList.toggle('on', S.cmp); break;
  }
  renderPanel();
});
document.addEventListener('input', (e) => {
  const i = e.target, id = i.id;
  if (id === 'slow') S.slow = +i.value;
  else if (id === 'run') for (const en of S.lineup) en.anim.speed = +i.value;
  else if (id === 'effort' && S.cur) S.cur.anim.effort = +i.value;
  else if (id === 'scrub' && S.cur?.anim.action) { const a = S.cur.anim.action; a.hold = true; a.speed = 0; a.t = +i.value * a.clip.len; S.paused = true; S.cur.anim.update(0); }
  else if (id === 'stress') BENCH.stress.spawn(+i.value);
  else if (id === 'paint') GLOBAL.uPaint.value = +i.value;
  else if (id === 'rimI') { S.rimI = +i.value; GLOBAL.uRim.value.setRGB(0.55, 0.68, 0.9).multiplyScalar(S.rimI); }
  else if (id.startsWith('w_') && S.cur) S.cur.c.wear[id.slice(2)].value = +i.value;
  else if (id.startsWith('d_face_')) { setOver(['face', id.slice(7)], +i.value); queueFace(); }
  else if (id.startsWith('d_build_')) setOver(['build', id.slice(8)], +i.value);
  else if (id === 'd_height') setOver(['height'], +i.value);
  else if (id.startsWith('c_')) { const k = id.slice(2); if (k === 'skin' || k === 'lip') setOver([k], i.value); else if (k === 'hair') setOver(['hair', 'color'], i.value); else setOver(['face', k], i.value); queueFace(); }
  else if (id.startsWith('p_')) { setOver(['palette', id.slice(2)], i.value); const m = S.cur?.c.mat[id.slice(2)]; if (m) m.color.set(i.value); }
});
function queueFace() { if (S.tab !== 'face') return; clearTimeout(faceT); faceT = setTimeout(() => BENCH.face.build(), 350); }
async function rebuild() {
  if (S.tab === 'face') return BENCH.face.build();
  for (const k in S.cache) if (k.startsWith(S.key + '@')) { S.cache[k].anim?.cape?.dispose(); delete S.cache[k]; }
  await BENCH[S.tab].enter();
}
document.addEventListener('change', (e) => { if (e.target.id === 'ch') { S.key = e.target.value; goto(S.tab); } });
function setWear(o) { if (!S.cur) return; for (const k in o) S.cur.c.wear[k].value = o[k]; renderPanel(); }
function stepAll(dt) { S.paused = true; if (S.duel) { if (dt > 0) BENCH.forms.tick(dt); return; } for (const en of S.lineup) { const a = en.anim.action; if (a) { a.hold = true; a.speed = 0; a.t = Math.max(0, Math.min(a.clip.len, a.t + dt)); en.anim.update(0); } else en.anim.update(Math.max(0, dt)); } }

// ------------------------------------------------------------------ A/B snapshot
function snapshot() { draw(); S.snapURL = renderer.domElement.toDataURL('image/png'); ab.querySelector('img').src = S.snapURL; $('#snap').textContent = 'snapshot ✓'; }
addEventListener('pointermove', (e) => { if (!S.cmp) return; const x = e.clientX / innerWidth * 100; ab.querySelector('img').style.clipPath = `inset(0 ${100 - x}% 0 0)`; ab.querySelector('i').style.left = x + '%'; ab.querySelector('em').style.left = `calc(${x}% - 96px)`; });

// ------------------------------------------------------------------ debug overlays drawn each frame
const dbg = new THREE.Group(); scene.add(dbg);
const capMat = new THREE.MeshBasicMaterial({ color: '#43e0ff', wireframe: true, transparent: true, opacity: 0.45, depthTest: false });
function drawOverlays() {
  for (const c of [...dbg.children]) { dbg.remove(c); c.geometry?.dispose(); }
  if (S.cols && S.cur?.anim?.cape) {
    for (const [a, b, r] of S.cur.anim.cape.capsules()) {
      const L = a.distanceTo(b), g = new THREE.CapsuleGeometry(r, L, 3, 12), m = new THREE.Mesh(g, capMat);
      m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); dbg.add(m);
    }
  }
  // height ruler in the lineup: drawn in HTML against projected marks
  rulerEl.innerHTML = '';
  if (S.ruler && S.tab === 'lineup') for (let h = 1.5; h <= 2.05; h += 0.1) {
    const p = new THREE.Vector3(-3.4, h, 0).project(camera), y = (1 - (p.y + 1) / 2) * innerHeight;
    rulerEl.insertAdjacentHTML('beforeend', `<div style="top:${y}px;width:100%;border-top:1px dashed rgba(255,255,255,.25)"><span style="margin-left:290px">${h.toFixed(1)} m</span></div>`);
  }
}

// ------------------------------------------------------------------ loop
const clock = new THREE.Clock();
let fps = 60, ms = 16;
function draw() {
  renderer.setViewport(0, 0, innerWidth, innerHeight); renderer.setScissorTest(false);
  renderer.render(scene, camera);
  if (S.inset && S.tab !== 'face' && S.cur && !Q.get('shot')) {
    // the fight camera at the slice's real framing; the box is a phone-landscape slice of it
    const w = Math.round(Math.min(420, innerWidth * 0.3)), h = Math.round(w * 9 / 16);
    const at = S.tab === 'lineup' ? new THREE.Vector3(0, 0, 0) : S.cur.c.root.position;
    const p = gamePose(at); gameCam.position.copy(p.pos); gameCam.lookAt(p.tgt); gameCam.aspect = w / h; gameCam.updateProjectionMatrix();
    renderer.setScissorTest(true); renderer.setViewport(innerWidth - w - 10, 84, w, h); renderer.setScissor(innerWidth - w - 10, 84, w, h);
    renderer.render(scene, gameCam); renderer.setScissorTest(false);
    Object.assign(inset.style, { width: w + 'px', height: h + 'px', display: 'block' });
  } else inset.style.display = 'none';
}
function loop() {
  requestAnimationFrame(loop);
  const raw = Math.min(clock.getDelta(), 0.05), dt = S.paused ? 0 : raw * S.slow;
  const t0 = performance.now();
  tick(dt);
  if (!LAB.manual) { for (const en of S.lineup) en.anim.update(dt); if (S.duel) BENCH.forms.tick(dt); }
  if (S.clones.length && S.srcBones) for (const cl of S.clones) { const bs = cl.userData.bones; for (let i = 0; i < bs.length; i++) { bs[i].position.copy(S.srcBones[i].position); bs[i].quaternion.copy(S.srcBones[i].quaternion); bs[i].scale.copy(S.srcBones[i].scale); } }
  if (S.spin) { if (S.tab === 'face' && S.head) S.head.root.rotation.y += raw * 0.6; else if (S.cur) S.cur.c.root.rotation.y += raw * 0.5; }
  if (S.look && S.head) for (const e of S.head.eyes) { const p = e.parent.worldToLocal(camera.position.clone()); e.lookAt(e.parent.localToWorld(p)); }
  if (flicker) flicker.intensity = 9 * (0.85 + Math.sin(clock.elapsedTime * 13) * 0.06 + Math.sin(clock.elapsedTime * 7.3) * 0.08);
  controls.update();
  drawOverlays();
  draw();
  ms = ms * 0.9 + (performance.now() - t0) * 0.1; fps = fps * 0.95 + (1 / Math.max(raw, 1e-3)) * 0.05;
  const I = renderer.info.render;
  $('#perf').textContent = `${perfMsg}\n${fps.toFixed(0)} fps · ${ms.toFixed(1)} ms cpu · ${I.calls} calls · ${(I.triangles / 1000).toFixed(0)}k tris · ${renderer.info.memory.geometries} geos`;
}
function fitView() {
  camera.aspect = innerWidth / innerHeight;
  const pw = Q.get('shot') || innerWidth < 700 ? 0 : 288;  // the side panel's footprint
  camera.setViewOffset(innerWidth, innerHeight, -pw / 2, 0, innerWidth, innerHeight);
  camera.updateProjectionMatrix();
}
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); fitView(); });
fitView();

// ------------------------------------------------------------------ automation hooks (headless checks)
const LAB = window.LAB = {
  THREE, scene, camera, controls, renderer, S,
  goto, setLight, frame: frame3, fview, holdPose, draw,
  render(r) { S.render = r; applyRender(); },
  view(v) { if (S.tab === 'face') fview(v); else frame3(v); },
  step(sec) { this.manual = true; for (let i = 0; i < Math.round(sec * 60); i++) { tick(1 / 60); for (const en of S.lineup) en.anim.update(1 / 60); if (S.duel) BENCH.forms.tick(1 / 60); } draw(); },
  exchange(n) { BENCH.forms.run(n); },
  // show an expression on the face bench's head (char/expression.js): LAB.expr('warm'), LAB.expr('warm_t')
  expr(n) { const e = S.head?.expr; if (e) { e.show(n); e.gaze[0] = 0; e.gaze[1] = 0; draw(); } return !!e; },
};
(async () => {
  try { setLight(S.light); await goto(S.tab); if (Q.get('v')) LAB.view(Q.get('v')); }
  catch (e) { console.error(e); status('FAILED: ' + e.message); }
  $('#load').remove(); LAB.ready = true; loop();
})();
