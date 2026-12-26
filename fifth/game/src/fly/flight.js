// STUB by Leader: energy flight with the one rule in it, nearness pays. Juno replaces this and measures it.
import * as THREE from 'three';
export default function create(G) {
  const V = () => new THREE.Vector3(), f = V(), n = V(), tip = [V(), V()], r = V(); let yaw = 0, rest = 0;
  const F = { pos: V(), vel: V(), quat: new THREE.Quaternion(), speed: 30, height: 0, agl: 50, bank: 0, pitch: 0, folded: 0, braking: 0, stateName: 'fly', wings: tip, gain: 0, closest: 99, metrics: {}, push(v) { F.pitch += v.y * .01; F.speed += v.length() * .5; },
    teleport(p, y = 0) { F.pos.copy(p); yaw = y; F.speed = 30; F.pitch = -.05; F.bank = 0; F.stateName = 'fly'; rest = 0; },
    step(dt) {
      const st = G.game.state; if (st !== 'fly') return; const I = G.input, s = I.stick; F.folded += ((I.fold.down ? 1 : 0) - F.folded) * Math.min(1, dt * 7); F.braking += ((I.brake.down ? 1 : 0) - F.braking) * Math.min(1, dt * 6);
      F.bank += (s.x * 1.1 - F.bank) * Math.min(1, dt * 3.2); yaw -= F.bank * dt * 1.05; const want = -s.y * .75 - .06 - F.folded * .35; F.pitch += (want - F.pitch) * Math.min(1, dt * 2.4); if (F.speed < 16) F.pitch -= (16 - F.speed) * dt * .12;
      F.quat.setFromEuler(new THREE.Euler(F.pitch, yaw, -F.bank, 'YXZ')); f.set(0, 0, -1).applyQuaternion(F.quat); r.set(1, 0, 0).applyQuaternion(F.quat);
      F.speed += -f.y * 9.8 * dt * 1.25; F.speed -= (F.speed * F.speed * (.00055 - F.folded * .00022 + F.braking * .0022) + .25) * dt; F.speed = Math.max(9, Math.min(95, F.speed)); F.vel.copy(f).multiplyScalar(F.speed); F.vel.y -= Math.max(0, 1 - F.speed / 22) * 6 + .6 + F.braking * 2; F.pos.addScaledVector(F.vel, dt);
      let d = 99; for (const [i, sd] of [[0, -1], [1, 1]]) { tip[i].copy(F.pos).addScaledVector(r, sd * 5); d = Math.min(d, G.land.near(tip[i], 20).d); } F.closest = d; F.gain = d < 9 && F.speed > 18 ? (1 - Math.max(0, d) / 9) ** 2 * 7 : 0; F.speed += F.gain * dt;
      const h = G.land.height(F.pos.x, F.pos.z); F.agl = F.pos.y - h; F.stateName = F.agl < 9 ? 'skim' : F.folded > .5 ? 'fold' : 'fly';
      if (F.agl < .9) { F.pos.y = h + .9; if (F.speed < 24) { F.stateName = 'roll'; F.speed -= 9 * dt; rest += dt; if (F.speed < 9.5 || rest > 2.5) { F.stateName = 'rest'; G.events.emit('touch', { soft: .5 }); G.game.landed(.5); } } else { G.land.normal(F.pos.x, F.pos.z, n); F.pitch = Math.max(F.pitch, .12); F.speed *= 1 - .25 * dt * 6; G.events.emit('bounce', { speed: F.speed }); } } else rest = 0;
    } };
  return F;
}
