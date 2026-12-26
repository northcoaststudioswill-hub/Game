// What the planter's stick does, shown: a string of dots from the planter to where the flyer would come down, in the planter's colour, only while they hold. Owned by Juno.
import * as THREE from 'three';
const N = 15;
export function createAim(G) {
  const mat = [0, 1].map(i => new THREE.MeshBasicMaterial({ color: G.art?.PLAYER?.[i] || ['#ff1d7c', '#00a844'][i] })), dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), mat[0], N), rings = new THREE.InstancedMesh(new THREE.RingGeometry(.72, 1, 28).rotateX(-Math.PI / 2), mat[0], 2), m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), to = new THREE.Vector3(); let k = 0, run = 0;
  for (const o of [dots, rings]) { o.frustumCulled = false; o.visible = false; o.castShadow = o.receiveShadow = false; o.userData.still = false; o.name = 'aim'; G.scene.add(o); }
  return function draw(S, real) {
    const on = S.on && S.t > .18 && G.game.state === 'playing'; k += ((on ? 1 : 0) - k) * Math.min(1, real * (on ? 9 : 16)); if (k < .03) { dots.visible = rings.visible = false; return; } dots.visible = rings.visible = true;
    if (on) { if (!dots.wasOn) to.copy(S.target); else to.lerp(S.target, 1 - Math.exp(-14 * real)); dots.material = rings.material = mat[S.hub.i]; dots.from = S.hub; } dots.wasOn = on; if (!dots.from) return; run = (run + real * (.6 + S.c)) % 1;
    const a = dots.from.pos, y0 = a.y + dots.from.tall, peak = Math.max(y0, to.y) + .8 + S.c * 6.5; for (let i = 0; i < N; i++) { const t = (i + run) / N, u = 1 - t; const w = S.drift || a, wx = S.drift ? w.x : 0, wz = S.drift ? w.z : 0; p.set(a.x + (to.x - wx - a.x) * t + wx * t * t, u * u * y0 + 2 * u * t * (2 * peak - (y0 + to.y) / 2) + t * t * to.y, a.z + (to.z - wz - a.z) * t + wz * t * t); const r = (.13 + .1 * S.c) * k * Math.min(1, t * 6) * Math.min(1, u * 8 + .25); dots.setMatrixAt(i, m.compose(p, q, s.set(r, r, r))); }
    const pulse = S.ripe ? 1 + Math.sin(G.time.real * 14) * .12 : 1; for (let i = 0; i < 2; i++) { const r = (i ? .55 : 1.25 + .5 * S.c) * k * pulse; rings.setMatrixAt(i, m.compose(p.set(to.x, to.y + .09 + i * .01, to.z), q, s.set(r, 1, r))); } dots.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = true;
  };
}
