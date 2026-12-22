// Head gallery: a contact sheet of faces for art checks.
//   ?set=trio|cast|expr|hair|beards|hats|glasses|roll  &yaw=deg  &pitch=deg  &dist=m (0.62)  &cols=n  &lod=1  &who=preset  &look=1
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Character } from '../src/character/character.js';
import { animateFace } from '../src/character/faceanim.js';
import { EXPRESSIONS, FACE_KEYS } from '../src/character/face.js';
import { PRESETS, HAIR_STYLES, BEARD_STYLES, GARMENTS, ARCHETYPES, randomCitizen, cloneDNA, sanitizeDNA } from '../src/character/dna.js';
import { quality } from '../src/character/materials.js';
import { makeRng } from '../src/core/rng.js';
const q = new URLSearchParams(location.search), set = q.get('set') || 'trio', num = (k, d) => (q.has(k) ? +q.get(k) : d);
if (q.has('q')) quality.level = q.get('q');
const who = q.get('who') || 'ilse', pick = () => (/^\d+/.test(who) ? cast()[+who] : cloneDNA(PRESETS[who]));
const cast = () => { const plan = ['brann', 'worker', 'worker', 'merchant', 'merchant', 'merchant', 'scholar', 'scholar', 'soldier', 'soldier', 'elder', 'elder', 'youth', 'youth', 'youth', 'casimir', 'aristocrat', 'outcast']; return [...plan.map((a, i) => (PRESETS[a] ? cloneDNA(PRESETS[a]) : randomCitizen(4000 + i * 7919, a)))]; };
const vary = (list, f) => list.map((x) => { const d = pick(); f(d, x); return [sanitizeDNA(d), 'neutral', x]; });
const noHat = (d) => { d.outfit = d.outfit.filter((g) => g.type !== 'hat'); };
let items = {
  trio: () => ['ilse', 'brann', 'casimir'].map((k) => [cloneDNA(PRESETS[k]), q.get('face') || 'neutral', k]),
  cast: () => cast().map((d) => [d, q.get('face') || 'neutral', d.name + ' · ' + d.role]),
  one: () => [[pick(), q.get('face') || 'neutral', who]],
  expr: () => Object.keys(EXPRESSIONS).map((k) => [pick(), k, k]),
  hair: () => vary(HAIR_STYLES, (d, x) => { noHat(d); d.hair.style = x; }),
  beards: () => vary(BEARD_STYLES, (d, x) => { d.hair.beard = x; }),
  hats: () => vary(GARMENTS.hat.params.style, (d, x) => { noHat(d); d.outfit.push({ type: 'hat', style: x, color: q.get('c') || '#4a5a63', trim: '#b08d57' }); }),
  glasses: () => vary(GARMENTS.glasses.params.style, (d, x) => { d.outfit.push({ type: 'glasses', style: x, color: '#c9a45c', trim: '#4a3326' }); }),
  roll: () => ARCHETYPES.flatMap((a) => [1, 2, 3].map((i) => { const d = randomCitizen(i * 991 + a.length * 77, a); return [d, 'neutral', d.name + ' · ' + a]; })),
}[set]();
if (q.has('only')) items = q.get('only').split(',').map((i) => items[+i]);
const cols = num('cols', Math.min(items.length, items.length > 9 ? 6 : 3)), rows = Math.ceil(items.length / cols), cw = Math.floor(innerWidth / cols), ch = Math.floor(innerHeight / rows);
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = num('ev', 0.95); r.setScissorTest(true);
document.body.appendChild(r.domElement);
const s = new THREE.Scene(); s.background = new THREE.Color(q.get('bg') || '#7f8a94');
s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.42;
const key = new THREE.DirectionalLight('#ffe6c4', 2.3); key.position.set(1.6, 3.4, 2.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.01;
Object.assign(key.shadow.camera, { left: -0.6, right: 0.6, top: 0.6, bottom: -0.6, near: 0.5, far: 8 }); s.add(key, key.target, new THREE.HemisphereLight('#bcd0e4', '#8a7258', 0.7));
const cam = new THREE.PerspectiveCamera(num('fov', 26), cw / ch, 0.03, 60), yaw = (num('yaw', 18) * Math.PI) / 180, pitch = (num('pitch', 3) * Math.PI) / 180, dist = num('dist', 0.95);
let tris = 0, ms = 0;
items.forEach(([dna, face, label], i) => {
  const c = new Character(dna, { lod: num('lod', 0) }); s.add(c.group); ms += c.buildMs;
  const rng = makeRng(5), an = { char: c, face: Object.fromEntries(FACE_KEYS.map((k) => [k, 0])), blink: { t: 1, next: 9 }, saccade: { t: 0, next: 9, x: 0, y: 0 }, look: { target: null, weight: 0 }, rng, time: 0 };
  c.group.updateMatrixWorld(true);
  const h = c.bone('head').getWorldPosition(new THREE.Vector3()); h.y += c.M.headH * num('up', 0.28);
  cam.position.set(h.x + Math.sin(yaw) * Math.cos(pitch) * dist, h.y + Math.sin(pitch) * dist, h.z + Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(h);
  if (num('look', 1)) { an.look.target = cam.position; an.look.weight = 1; }
  animateFace(an, { [face]: 1 }, 0, false); if (q.has('blink')) { an.blink.t = +q.get('blink'); animateFace(an, { [face]: 1 }, 0, false); }
  c.group.updateMatrixWorld(true);
  key.target.position.copy(h); key.position.copy(h).add(new THREE.Vector3(1.6, 3, 2.6)); key.target.updateMatrixWorld();
  const x = (i % cols) * cw, y = innerHeight - (Math.floor(i / cols) + 1) * ch;
  r.setViewport(x, y, cw, ch); r.setScissor(x, y, cw, ch); r.render(s, cam);
  for (const m of c.meshes) if (/face|eyes/.test(m.name) || num('lod', 0)) tris += m.geometry.index.count / 3;
  s.remove(c.group); c.dispose();
  const e = document.createElement('div'); e.textContent = label; e.style.cssText = `position:absolute;left:${x + 6}px;top:${innerHeight - y - 20}px;font:12px sans-serif;color:#fff;text-shadow:0 1px 2px #000`; document.body.append(e);
});
window.__stats = { avgFaceTris: Math.round(tris / items.length), avgBuildMs: Math.round(ms / items.length) };
window.__done = true;
