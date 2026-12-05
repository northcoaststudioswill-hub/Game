// GAR developer laboratory: inspect characters, materials, deterioration and the skeleton.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeRenderer, makeDaylight, tick } from '../render/stage.js';
import { buildCharacter } from '../char/builder.js';
import { CHARACTERS } from '../char/defs.js';
import { Animator } from '../anim/animator.js';

const renderer = makeRenderer();
const scene = new THREE.Scene();
const light = makeDaylight(renderer, scene, { shadowSize: 2.5 });
const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.02, 600);
camera.position.set(0.9, 1.4, 3.6);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.0, 0); controls.enableDamping = true;

// ground: a turntable of packed earth
const ground = new THREE.Mesh(new THREE.CircleGeometry(4, 64), new THREE.MeshStandardMaterial({ color: '#6b6450', roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const state = { char: null, key: new URLSearchParams(location.search).get('c') || 'KAEL', helper: null, wire: false };
const VIEWS = {
  full: [[0.9, 1.25, 3.7], [0, 0.98, 0]],
  face: 'head:0.04,0.03,0.5',
  face3q: 'head:-0.3,0.04,0.38',
  hands: [[0.3, 0.95, 1.0], [0, 0.92, 0]],
  ram: [[0.9, 1.15, 0.7], [0.4, 1.05, 0]],
  back: [[-0.6, 1.4, -2.6], [0, 1.1, 0]],
  side: [[3.4, 1.2, 0.0], [0, 0.98, 0]],
  q34: [[2.4, 2.3, 2.6], [0, 0.85, 0.2]],
};
function view(name) {
  let v = VIEWS[name]; if (!v || !state.char) return;
  if (typeof v === 'string') {
    const [bone, o] = v.split(':'), off = o.split(',').map(Number), J = state.char.J[bone], t = [J[0], J[1] + 0.07, J[2] + 0.06];
    camera.position.set(t[0] + off[0], t[1] + off[1], t[2] + off[2]); controls.target.set(...t); controls.update(); return;
  }
  const H = state.char.def.height / 1.86;
  camera.position.set(v[0][0], v[0][1] * H, v[0][2]); controls.target.set(v[1][0], v[1][1] * H, v[1][2]); controls.update();
}

function load(key) {
  if (state.anim?.cape) state.anim.cape.dispose();
  if (state.char) { scene.remove(state.char.root); state.char.root.traverse(o => o.geometry?.dispose()); }
  if (state.helper) { scene.remove(state.helper); state.helper = null; }
  state.key = key;
  const Q = new URLSearchParams(location.search);
  const def = Q.get('bare') ? { ...CHARACTERS[key], gear: { none: true }, hair: { ...CHARACTERS[key].hair, locks: false } } : CHARACTERS[key];
  const c = buildCharacter(def);
  scene.add(c.root); state.char = c;
  state.anim = Q.get('bind') ? null : new Animator(c, { scene });
  buildAnimUI();
  info(`${c.def.name} · ${c.info.tris.toLocaleString()} tris · built ${c.info.ms} ms`);
  buildWearUI();
  return c;
}

// ---- UI
const ui = document.createElement('div'); ui.id = 'ui'; document.body.appendChild(ui);
if (new URLSearchParams(location.search).get('shot')) ui.style.display = 'none';
const inf = document.createElement('div'); inf.id = 'info'; document.body.appendChild(inf);
const info = (t) => (inf.textContent = t);
ui.innerHTML = `<h1>GAR · LABORATORY</h1>
<label>Character <select id="ch">${Object.keys(CHARACTERS).map(k => `<option ${k === state.key ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
<div class="sec">VIEW</div><div id="views">${Object.keys(VIEWS).map(v => `<button data-v="${v}">${v}</button>`).join('')}</div>
<div class="sec">INSPECT</div><button id="wire">wireframe</button><button id="skel">skeleton</button><button id="spin">turntable</button>
<div class="sec">ANIMATION</div><label>Speed m/s <input id="spd" type="range" min="0" max="6" step="0.1" value="0"></label><label>Slow-mo <input id="slow" type="range" min="0.05" max="1" step="0.05" value="1"></label><div id="clips"></div>
<div class="sec">DETERIORATION</div><div id="wear"></div>`;
ui.querySelector('#spd').oninput = (e) => state.anim && (state.anim.speed = +e.target.value);
ui.querySelector('#slow').oninput = (e) => (state.slow = +e.target.value);
function buildAnimUI() {
  const box = ui.querySelector('#clips'); box.innerHTML = '';
  if (!state.anim) return;
  for (const n of Object.keys(state.anim.moves)) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => state.anim.play(n); box.appendChild(b); }
}
ui.querySelector('#ch').onchange = (e) => { load(e.target.value); view('full'); };
ui.querySelector('#views').onclick = (e) => e.target.dataset.v && view(e.target.dataset.v);
ui.querySelector('#wire').onclick = (e) => { state.wire = !state.wire; e.target.classList.toggle('on', state.wire); Object.values(state.char.mat).forEach(m => (m.wireframe = state.wire)); };
ui.querySelector('#skel').onclick = (e) => {
  if (state.helper) { scene.remove(state.helper); state.helper = null; } else { state.helper = new THREE.SkeletonHelper(state.char.root); scene.add(state.helper); }
  e.target.classList.toggle('on', !!state.helper);
};
ui.querySelector('#spin').onclick = (e) => { state.spin = !state.spin; e.target.classList.toggle('on', state.spin); };
function buildWearUI() {
  const W = state.char.wear, box = ui.querySelector('#wear'); box.innerHTML = '';
  for (const k of ['uDirt', 'uMud', 'uMudLine', 'uWet', 'uWetLine', 'uSoot', 'uScratch', 'uDamage', 'uBlood', 'uFray']) {
    const l = document.createElement('label'); l.innerHTML = `${k.slice(1)} <input type="range" min="0" max="1" step="0.01" value="${W[k].value}">`;
    l.querySelector('input').oninput = (e) => (W[k].value = +e.target.value);
    box.appendChild(l);
  }
}

// ---- loop
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05) * (state.slow ?? 1); tick(dt);
  if (state.anim && !window.LAB.manual) state.anim.update(dt);
  if (state.spin && state.char) state.char.root.rotation.y += dt * 0.5;
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

// exposed for automated checks
window.LAB = { step(sec) { this.manual = true; for (let i = 0; i < Math.round(sec * 60); i++) { tick(1 / 60); state.anim.update(1 / 60); } renderer.render(scene, camera); }, THREE, scene, camera, controls, renderer, state, load, view, CHARACTERS };
setTimeout(() => {
  try { load(state.key); view(new URLSearchParams(location.search).get('v') || 'full'); }
  catch (e) { console.error(e); info('BUILD FAILED: ' + e.message); }
  document.getElementById('load').remove();
  window.LAB.ready = true;
  frame();
}, 30);
