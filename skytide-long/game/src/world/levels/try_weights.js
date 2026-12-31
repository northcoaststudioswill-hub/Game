// THE FLOOR WITH THE WEIGHT alone, with outer walls and a hole to come in by (Esme). ?level=try_weights
import * as THREE from 'three'; import weights from '../../scales/weights.js';
export default function (K, G) {
  const H = 15, box = (x, y, z, w, h, d, m, ud) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), G.art.material(m)); o.position.set(x, y - h / 2, z); o.receiveShadow = true; Object.assign(o.userData, { surface: 'stone', camIgnore: true }, ud); K.root.add(o); K.colliders.push(o); return o; };
  for (const s of [-1, 1]) box(s * 12.4, H + 8, -9, .8, H + 16, 22, 'rock'); box(0, H + 8, -20.4, 25.6, H + 16, .8, 'rock'); box(0, -7, -9, 24, 1, 22, 'sand'); box(0, .8, 1.8, 24, .8, .4, 'stone'); box(0, H + .8, 1.8, 24, .8, .4, 'stone');
  box(4, -6.6, -13, 3, .4, 3, 'coral_a', { bounce: 11 });   // hurls him in from below, as the blue gong will
  G.weights = weights(K, G, { x: 0, y: 0, z: 0, H, hole: [4.4, -14.2, 4.6, 5.2] }); return { name: 'ONE WEIGHT', stamp: 'air', spawn: { pos: [4, -6.9, -9], yaw: Math.PI }, killY: -40, mood: 'mesas', cell: 40, bounds: 300, move: 'town' };
}
