// The front, printed on the floor. (Knox)  Blue and white staff vanish in a blue and white shop, so every waking foe stands on a mustard arc: that side says no.
// Tomato while he winds up. Gone while he is off balance: now.
import * as THREE from 'three';
import { TELL } from './index.js';
const MUSTARD = 0xf0b01e, cache = new Map();
function arc(half, r) { const k = half.toFixed(2) + '|' + r.toFixed(2); if (cache.has(k)) return cache.get(k); const P = [], n = 22, r0 = r + .55, r1 = r + .95; const pt = (a, q) => [Math.sin(a) * q, 0, Math.cos(a) * q], quad = (a, b, i, o) => P.push(...pt(a, i), ...pt(a, o), ...pt(b, o), ...pt(a, i), ...pt(b, o), ...pt(b, i));
  for (let i = 0; i < n; i++) quad(-half + i / n * 2 * half, -half + (i + 1) / n * 2 * half, r0, r1); P.push(...pt(-.16, r1 + .1), ...pt(0, r1 + .5), ...pt(.16, r1 + .1));   // a small beak: he looks this way
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); cache.set(k, g); return g; }
export function facing(G, E, half) {
  const mat = c => { const m = facing['m' + c]; if (m) return m; let n; try { n = G.art.material('flat', { color: c, noLine: true }); } catch { } return facing['m' + c] = n || new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }); };
  const m = new THREE.Mesh(arc(half, E.r), mat(MUSTARD)); m.renderOrder = 1; G.scene.add(m); let s = 0;
  return { frame(awake) { const show = awake && !E.dead && !E.open(); s += ((show ? 1 : 0) - s) * .3; m.visible = s > .05; if (!m.visible) return; const hot = E.state === 'tell' || E.state === 'thrust'; m.material = mat(hot ? TELL : MUSTARD); m.position.copy(E.pos); m.position.y += .05; m.rotation.y = E.yaw; const k = s * (hot ? 1.15 + Math.sin(G.time.t * 30) * .05 : 1); m.scale.set(k, 1, k); }, dispose() { G.scene.remove(m); } };
}
