// STUB by Leader. Juno replaces this.
import * as THREE from 'three';
export default function create(G) {
  const f = new THREE.Vector3(), r = new THREE.Vector3(), P = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), facing: new THREE.Vector3(0, 0, -1), yaw: Math.PI, speed: 0, lean: 0, grounded: true, state: 'idle', stateTime: 0, coat: 4, metrics: {}, touch() { P.coat--; G.events.emit('hunter:touch', { coat: P.coat }); if (P.coat <= 0) G.game.die(); }, warm() { P.coat = 4; }, teleport(p, y = 0) { P.pos.copy(p); P.vel.set(0, 0, 0); P.yaw = y; P.facing.set(Math.sin(y), 0, Math.cos(y)); }, revive() { P.coat = 4; }, setCine() { },
    step(dt) { if (G.game.state !== 'playing') return; const I = G.input; G.camera.getWorldDirection(f); f.y = 0; f.normalize(); r.crossVectors(f, G.camera.up); let x = f.x * I.move.y + r.x * I.move.x, z = f.z * I.move.y + r.z * I.move.x; if (I.world) { x = I.world.x; z = I.world.z; } const k = 1 - Math.exp(-3 * dt); P.vel.x += (x * 14 - P.vel.x) * k; P.vel.z += (z * 14 - P.vel.z) * k; P.speed = Math.hypot(P.vel.x, P.vel.z); if (P.speed > .3) { P.facing.set(P.vel.x, 0, P.vel.z).normalize(); P.yaw = Math.atan2(P.facing.x, P.facing.z); } P.pos.addScaledVector(P.vel, dt); P.pos.y = G.ground.height(P.pos.x, P.pos.z); P.state = P.speed > .5 ? 'skate' : 'idle'; } };
  return P;
}
