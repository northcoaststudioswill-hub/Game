import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Character } from '../src/character/character.js';
import { PRESETS } from '../src/character/dna.js';
const r = new THREE.WebGLRenderer({ antialias: true });
r.setSize(1200, 800); r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(r.domElement);
const s = new THREE.Scene(); s.background = new THREE.Color('#3a332e');
const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.5;
const key = new THREE.DirectionalLight('#ffe2c0', 2.5); key.position.set(2, 4, 3); key.castShadow = true; s.add(key);
const cam = new THREE.PerspectiveCamera(30, 1.5, 0.05, 50);
const q = new URLSearchParams(location.search);
const mode = q.get('mode') || 'all';
const chars = [];
['ilse', 'brann', 'casimir'].forEach((k, i) => { const c = new Character(PRESETS[k]); c.group.position.x = (i - 1) * 0.8; s.add(c.group); chars.push(c); });
if (mode === 'face') { cam.position.set(0.8 * (+q.get('i') - 1), 1.62 * (chars[+q.get('i')].M.H / 1.75) , 0.55); cam.lookAt(0.8 * (+q.get('i') - 1), 1.6 * (chars[+q.get('i')].M.H / 1.75), 0); }
else if (mode === 'back') { cam.position.set(0, 1.1, -6); cam.lookAt(0, 0.95, 0); }
else { cam.position.set(0, 1.1, 6); cam.lookAt(0, 0.95, 0); }
s.add(new THREE.Mesh(new THREE.CircleGeometry(4, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6b5a48' })));
r.render(s, cam);
window.__stats = chars.map((c) => c.stats);
window.__done = true;
