// STUB by Leader. Juno replaces this.
import * as THREE from 'three';
export default function create(G) {
  const f = new THREE.Vector3(), r = new THREE.Vector3();
  const P = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), facing: new THREE.Vector3(0, 0, -1), yaw: 0, grounded: false, groundNormal: new THREE.Vector3(0, 1, 0), state: 'idle', stateTime: 0, chain: 0, health: 4, maxHealth: 4, clapper: { state: 'home', pos: new THREE.Vector3(), target: null }, aimTarget: null, metrics: {},
    hurt({ damage = 1 } = {}) { P.health -= damage; G.events.emit('player:hurt', { health: P.health }); if (P.health <= 0) G.game.die('hurt'); }, heal(n = 1) { P.health = Math.min(P.maxHealth, P.health + n); }, launch(v) { P.vel.copy(v); P.grounded = false; }, teleport(p, y = 0) { P.pos.copy(p); P.vel.set(0, 0, 0); P.yaw = y; }, revive() { P.health = P.maxHealth; }, setCine() { }, setSwim() { },
    step(dt) {
      if (G.game.state !== 'playing') return; const I = G.input; G.camera.getWorldDirection(f); f.y = 0; f.normalize(); r.crossVectors(f, G.camera.up);
      const wx = f.x * I.move.y + r.x * I.move.x, wz = f.z * I.move.y + r.z * I.move.x; P.vel.x = wx * 8; P.vel.z = wz * 8; if (wx || wz) { P.facing.set(wx, 0, wz).normalize(); P.yaw = Math.atan2(P.facing.x, P.facing.z); }
      if (I.jump.pressed && P.grounded) { P.vel.y = 12; P.grounded = false; I.jump.pressed = false; } P.vel.y -= 28 * dt; P.pos.addScaledVector(P.vel, dt);
      const g = G.physics.groundAt(P.pos.x, P.pos.y + 1, P.pos.z, 1.05); P.grounded = !!g && P.vel.y <= 0; if (P.grounded) { P.pos.y = g.point.y; P.vel.y = 0; } P.state = P.grounded ? (wx || wz ? 'run' : 'idle') : 'air';
      if (P.pos.y < G.game.level.killY) G.game.die('fall');
    } };
  return P;
}
