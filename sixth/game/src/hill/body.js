// The hill as a body in the game: takes the hands, turns the rolling over once per slice. All of the thinking is in sim.js. (Hana)
import * as THREE from 'three';
import { shape } from './shape.js';
import { createSim } from './sim.js';
export default function create(G) {
  const hear = (n, b, e) => { if (n === 'land') { if (e.v > 3) { G.events.emit('land', { ...e, thing: b }); G.input.rumble(Math.min(1, e.v / 12), .1); } b.squash = Math.min(.45, (e.v || 0) * .035); } else if (n === 'wall') { b.squash = .3; G.input.rumble(.5, .08); a.shake(.2); G.events.emit('wall', { thing: b, ...e }); } else if (n === 'bump') { a.shake?.(.1); G.events.emit('bump', { thing: b, ...e }); } else G.events.emit('thing:' + n, { thing: b, ...e }); }, a = { shake: k => G.eye?.shake?.(k) };
  const sim = createSim({ shape, on: hear }), H = sim.H, I = { x: 0, z: 0, up: false, down: false }; let was = 0;
  const B = { sim, H, pos: new THREE.Vector3(), vel: new THREE.Vector3(), get h() { return H.h; }, get hv() { return H.hv; }, get w() { return H.w; }, get dish() { return H.dish; }, get loadSpeed() { return sim.loadSpeed; }, get speed() { return Math.hypot(H.vx, H.vz); },
    step(dt) {
      const J = G.input, s = Math.sin(G.eye.yaw), k = Math.cos(G.eye.yaw), x = J.stick.x, y = J.stick.y; I.x = s * y - k * x; I.z = k * y + s * x; I.up = J.up.down; I.down = J.down.down;
      if (J.up.pressed && G.time.dt) { J.up.pressed = false; G.events.emit('up', {}); if (H.h < 0) G.events.emit('throw', { h: H.h }); } if (J.down.pressed && G.time.dt) { J.down.pressed = false; G.events.emit('down', {}); }
      sim.step(dt, I); B.pos.set(H.x, 0, H.z); B.vel.set(H.vx, 0, H.vz); if (sim.riding !== was) { G.events.emit('riding', { n: sim.riding, was }); was = sim.riding; }
    },
  };
  return B;
}
