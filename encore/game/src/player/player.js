// STUB by Leader. Juno replaces this.
import * as THREE from 'three';
export default function create(G) {
  const f = new THREE.Vector3(), r = new THREE.Vector3();
  const P = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), facing: new THREE.Vector3(0, 0, -1), yaw: Math.PI, grounded: false, state: 'idle', stateTime: 0, speed: 0, charge: 0, rampage: 0, drift: 0, health: 4, maxHealth: 4, metrics: {}, cup: { held: false, rattle: 0, cracks: 0, bump() { } },
    hurt({ damage = 1 } = {}) { P.health -= damage; G.events.emit('player:hurt', { health: P.health }); if (P.health <= 0) G.game.die('hurt'); }, launch(v) { P.vel.copy(v); P.grounded = false; }, teleport(p, y = 0) { P.pos.copy(p); P.vel.set(0, 0, 0); P.yaw = y; P.facing.set(Math.sin(y), 0, Math.cos(y)); }, revive() { P.health = P.maxHealth; }, setCine() { },
    step(dt) {
      if (G.game.state !== 'playing') return; const I = G.input; G.camera.getWorldDirection(f); f.y = 0; f.normalize(); r.crossVectors(f, G.camera.up); const sp = I.charge.down ? 18 : 9;
      let wx = f.x * I.move.y + r.x * I.move.x, wz = f.z * I.move.y + r.z * I.move.x; if (I.world) { wx = I.world.x; wz = I.world.z; } P.vel.x = wx * sp; P.vel.z = wz * sp; P.speed = Math.hypot(P.vel.x, P.vel.z); if (wx || wz) { P.facing.set(wx, 0, wz).normalize(); P.yaw = Math.atan2(P.facing.x, P.facing.z); }
      if (I.jump.pressed && P.grounded) { P.vel.y = 12; P.grounded = false; I.jump.pressed = false; } P.vel.y -= 28 * dt; const c = G.stock.collide({ pos: P.pos, radius: .9, height: 1.8, vel: P.vel, state: P }); P.pos.add(c.push).addScaledVector(P.vel, dt);
      const g = G.physics.groundAt(P.pos.x, P.pos.y + 1, P.pos.z, 1.05); P.grounded = !!g && P.vel.y <= 0; if (P.grounded) { P.pos.y = g.point.y; P.vel.y = 0; } P.state = P.grounded ? (P.speed > 1 ? (sp > 9 ? 'charge' : 'trot') : 'idle') : 'leap';
      if (P.pos.y < G.game.level.killY) G.game.die('fall');
    } };
  return P;
}
