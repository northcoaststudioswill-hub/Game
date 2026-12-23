// Wardrobe sheet: many people in one picture (who: 0-17, 'ilse', 'youth:123', 'low:marrow'). window.sheet({ who, clip, t, yaw, cam:[y, dist, ty], gap, lod })
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Character } from '../src/character/character.js';
import { Animator } from '../src/animation/animator.js';
import { lowRoster } from '../src/game/quarter/people.js';
import { PRESETS, randomCitizen, cloneDNA } from '../src/character/dna.js';
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; document.body.style.margin = 0; document.body.appendChild(r.domElement);
const s = new THREE.Scene(); s.background = new THREE.Color('#8f9aa6');
const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.36;
const key = new THREE.DirectionalLight('#fff0d8', 1.9); key.position.set(3, 5, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01; s.add(key, key.target);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#a89c8a' })); floor.receiveShadow = true; s.add(floor);
const PLAN = [['worker', 'brann'], ['worker'], ['worker'], ['merchant'], ['merchant'], ['merchant'], ['scholar'], ['scholar'], ['soldier'], ['soldier'], ['elder'], ['elder'], ['youth'], ['youth'], ['youth'], ['aristocrat', 'casimir'], ['aristocrat'], ['outcast']];
const cache = new Map();
window.person = (k, lod, copy = 0) => {
  const id = k + (lod ? 'L' : '') + copy; if (cache.has(id)) return cache.get(id);
  const dna = typeof k === 'number' ? (PLAN[k][1] ? cloneDNA(PRESETS[PLAN[k][1]]) : randomCitizen(4000 + k * 7919, PLAN[k][0])) : k.startsWith('low:') ? lowRoster().find((p) => p.key === k.slice(4)).dna : k.includes(':') ? randomCitizen(+k.split(':')[1], k.split(':')[0]) : cloneDNA(PRESETS[k]);
  const c = new Character(dna, { lod }); c.anim = new Animator(c); s.add(c.group); cache.set(id, c); return c;
};
/** t may be a list: the same person at several moments (who has one entry). */
window.sheet = ({ who, clip = 'idle', t = 0.6, yaw = 0, cam = [1.15, 7, 0.95], gap = 0.85, lod = 0, w = 1600, h = 800, fov = 25, shift = 0, settle = 40 }) => {
  for (const c of cache.values()) c.group.visible = false;
  const times = Array.isArray(t) ? t : who.map(() => t), list = Array.isArray(t) ? t.map((_, i) => person(who[i % who.length], lod, i)) : who.map((k) => person(k, lod));
  r.setSize(w, h, false); r.domElement.style.width = w + 'px';
  const out = [];
  list.forEach((c, i) => {
    c.group.visible = true; c.group.position.set((i - (list.length - 1) / 2) * gap, 0, 0); c.group.rotation.y = (Array.isArray(yaw) ? yaw[i] : yaw) * Math.PI / 180; c.group.updateMatrixWorld(true);
    c.anim.play(Array.isArray(clip) ? clip[i] : clip, { fade: 0 });
    for (let q = 0; q <= settle; q++) { c.anim.base.t = times[i] - (settle - q) / 40 - 1 / 40; c.anim.update(1 / 40); }
    out.push([c.dna.name, c.stats.triangles, c.stats.drawCalls, Math.round(c.buildMs)]);
  });
  const k = new THREE.PerspectiveCamera(fov, w / h, 0.05, 60); k.position.set(shift, cam[0], cam[1]); k.lookAt(shift, cam[2], 0); key.target.position.set(shift, 0, 0); key.position.set(shift + 3, 5, 4);
  const e = Math.max(2, list.length * gap); Object.assign(key.shadow.camera, { left: -e, right: e, top: 3, bottom: -3 }); key.shadow.camera.updateProjectionMatrix();
  r.render(s, k); return JSON.stringify(out);
};
window.__done = true;
