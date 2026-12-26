// A grey roof for two: streets to cross, ledges at 3, 6, 9 and 13 m, an awning, a pole, an alley, water. Owned by Juno. Only for tests and level=gym.
import * as THREE from 'three';
export function gym(G) {
  const root = new THREE.Group(), colliders = [], box = (n, x, y, z, w, h, d, m = 'stone', u = {}) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), G.art.material(m)); o.position.set(x, y - h / 2, z); o.name = n; o.receiveShadow = o.castShadow = true; Object.assign(o.userData, u); root.add(o); colliders.push(o); return o; };
  box('start', 0, 0, 0, 40, 12, 30); box('far', 0, 0, -33, 40, 12, 20); box('left', -36, 0, -10, 16, 12, 40); box('low', 40, -3, -10, 22, 9, 46);
  box('l3', -12, 3, -8, 8, 3, 6, 'wall'); box('l6', 12, 6, -10, 8, 6, 6, 'wall'); box('l9', -10, 9, -38, 10, 9, 8, 'wall'); box('l13', 10, 13, -38, 10, 13, 8, 'wall'); box('awning', 0, 2.6, -11, 6, .3, 4, 'cloth', { bounce: true, surface: 'cloth' });
  box('alleyA', 34, 2, 4, 1, 5, 14, 'wall'); box('alleyB', 38, 2, 4, 1, 5, 14, 'wall'); for (let i = 0; i < 8; i++) box('step' + i, -20.5 + i * 1.2 + 8, (i + 1) * .37, -3.2, 1.2, .37 * (i + 1), 2.4, 'stone');
  root.updateMatrixWorld(true); return { id: 'gym', root, spawn: { pos: new THREE.Vector3(0, .1, 8), yaw: Math.PI }, places: [], colliders, movers: [], updaters: [], entities: [], spots: [], paths: [], cameraZones: [], bounds: 80, sea: -9, killY: -20 };
}
