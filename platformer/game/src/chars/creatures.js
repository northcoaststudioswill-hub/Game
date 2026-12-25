// Temporary shapes with the final API (Pip). Real rigs replace these.
import * as THREE from 'three';
const D = { snapper: [.8, 1, .5], charger: [1, 1.3, .65], spitter: [.8, 1.5, .75], drifter: [.9, .8, 0], puffer: [.65, 1.3, 0] };
export function makeCreature(type, G) {
  const [radius, height, hitY] = D[type] || D.snapper, object = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x6b5aa0, emissive: 0xff2e9a, emissiveIntensity: 0 });
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 10), mat); m.position.y = hitY; object.add(m); const muzzle = new THREE.Object3D(); muzzle.position.set(0, hitY, radius); object.add(muzzle);
  return { object, muzzle, dims: { radius, height, hitY }, set(o) { if (o.open !== undefined) { mat.emissiveIntensity = o.open * 1.5; m.scale.y = 1 + o.open * .5; } }, hit() { }, frame() { }, dispose() { m.geometry.dispose(); mat.dispose(); } };
}
