// STUB by Leader: two runners on a soft leash, hold plants. Juno replaces this.
import * as THREE from 'three';
export default function create(G) {
  const V = () => new THREE.Vector3(), mk = i => ({ i, pos: V(), vel: V(), facing: new THREE.Vector3(0, 0, -1), yaw: 0, state: 'idle', stateTime: 0, grounded: true, planted: false }), a = mk(0), b = mk(1); a.partner = b; b.partner = a; const f = V(), r = V(), d = V();
  const D = { a, b, both: [a, b], mid: V(), arm: { points: Array.from({ length: 12 }, V), length: 2, tension: 0, load: 0 }, metrics: {}, setCine() { }, grab() { }, free() { },
    teleport(p, yaw = 0) { for (const q of D.both) { q.pos.copy(p); q.pos.x += q.i ? 1 : -1; q.vel.set(0, 0, 0); q.yaw = yaw; } },
    step(dt) {
      if (G.game.state === 'playing') { G.camera.getWorldDirection(f); f.y = 0; f.normalize(); r.crossVectors(f, G.camera.up);
        for (const q of D.both) { const I = G.input.p[q.i], was = q.planted; q.planted = I.hold.down && q.grounded; if (q.planted !== was) G.events.emit(q.planted ? 'plant' : 'release', { i: q.i, pos: q.pos.clone(), speed: q.partner.vel.length(), by: q.i });
          let x = f.x * I.move.y + r.x * I.move.x, z = f.z * I.move.y + r.z * I.move.x; if (I.world) { x = I.world.x; z = I.world.z; } const k = 1 - Math.exp(-9 * dt); if (q.planted) { q.vel.set(0, 0, 0); } else { q.vel.x += (x * 7 - q.vel.x) * k; q.vel.z += (z * 7 - q.vel.z) * k; if (I.hop.pressed && q.grounded) q.vel.y = 7.5; } q.vel.y -= 24 * dt;
          q.pos.addScaledVector(q.vel, dt); const g = G.physics.groundAt(q.pos.x, q.pos.y + 1, q.pos.z, 1.05); q.grounded = !!g && q.vel.y <= 0; if (q.grounded) { q.pos.y = g.point.y; q.vel.y = 0; } if (q.pos.y < (G.game.level.killY ?? -20)) q.pos.copy(G.game.level.spawn.pos); if (Math.hypot(q.vel.x, q.vel.z) > .5) q.yaw = Math.atan2(q.vel.x, q.vel.z); q.state = q.planted ? 'planted' : q.grounded ? (Math.hypot(q.vel.x, q.vel.z) > .5 ? 'run' : 'idle') : 'fly'; }
        d.copy(b.pos).sub(a.pos); const L = d.length(), over = L - 8; if (over > 0) { d.multiplyScalar(over / L); if (!a.planted) a.pos.addScaledVector(d, b.planted ? 1 : .5); if (!b.planted) b.pos.addScaledVector(d, a.planted ? -1 : -.5); } }
      D.mid.copy(a.pos).add(b.pos).multiplyScalar(.5); D.arm.length = a.pos.distanceTo(b.pos); D.arm.points.forEach((p, i) => { const t = i / 11; p.copy(a.pos).lerp(b.pos, t); p.y += 1.1 - Math.sin(t * Math.PI) * .4; });
    } };
  return D;
}
