// Flat grey-box world used only for animation / controller tests (?world=test).
import * as THREE from 'three';
import { CollisionWorld } from '../physics/colliders.js';

export function buildTestWorld() {
  const group = new THREE.Group();
  const collision = new CollisionWorld();
  const mat = new THREE.MeshLambertMaterial({ color: 0x9a8f7c });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshLambertMaterial({ color: 0xb9ab8e }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; group.add(ground);
  const grid = new THREE.GridHelper(200, 200, 0x6b6253, 0xa59a80); grid.position.y = 0.002; group.add(grid);
  const box = (x, z, hx, hz, y1, o = {}) => {
    collision.addBox({ x, z, hx, hz, y0: 0, y1, ...o });
    const top = Math.max(y1, o.yEnd ?? 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(hx * 2, top, hz * 2), mat);
    m.position.set(x, top / 2, z); m.rotation.y = o.yaw || 0; m.castShadow = m.receiveShadow = true; group.add(m);
  };
  box(4, 6, 1.5, 1.5, 1.0);
  box(8, 6, 1.5, 1.5, 1.8);
  box(8, 10.2, 1.5, 1.5, 1.8);
  box(-4, 6, 1.2, 2.0, 0.0, { yEnd: 1.6, steps: 9 });
  box(-4, 9.5, 1.2, 1.5, 1.6);
  collision.addCylinder({ x: 0, z: 8, r: 0.5, y0: 0, y1: 3 });
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 3, 20), mat); cyl.position.set(0, 1.5, 8); cyl.castShadow = true; group.add(cyl);
  collision.setTerrain((x, z) => (x < -10 ? (-10 - x) * 0.25 : 0));
  const slope = new THREE.Mesh(new THREE.PlaneGeometry(20, 40), mat);
  slope.geometry.rotateX(-Math.PI / 2); slope.rotation.z = -Math.atan(0.25); slope.position.set(-10 - 10 * Math.cos(Math.atan(0.25)), 10 * Math.sin(Math.atan(0.25)), 0); group.add(slope);
  return {
    group, collision, spawn: { x: 0, y: 0, z: 0, yaw: 0 }, interactables: [], update() {},
    sun: { dir: new THREE.Vector3(0.5, 0.8, 0.35).normalize(), color: new THREE.Color(1, 0.95, 0.86), intensity: 2.6 },
    sky: new THREE.Color('#cfd8cf'), fog: { color: new THREE.Color('#d9d2bd'), density: 0.004 },
  };
}
