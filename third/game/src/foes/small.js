// The small ones that hate the line. (Knox)  None of them can hurt a careful skater much; they cost her the line, and the line is time.
//   scuffer: rubs your cut out where it walks. Draw it tight and fast, or close the ring on the side it is leaving.
//   hopper:  steps out of any loop it sees closing. Close it while it is in the air, or draw wider than it can jump.
//   starer:  comes only while you do not look. Keep it in sight all the way round.
import * as THREE from 'three';
import { vec, inside } from './index.js';
const clamp = THREE.MathUtils.clamp, v = new THREE.Vector3(), diff = e => Math.atan2(Math.sin(e), Math.cos(e));
export function installSmall(G, F) {
  const black = () => black.m ??= new THREE.MeshStandardMaterial({ color: 0x0d0b0d, roughness: .85 }), salt = () => salt.m ??= new THREE.MeshStandardMaterial({ color: 0xe9e4de, roughness: .9 });
  const body = { scuffer: () => stand(1.9, .5, black, o => { const r = new THREE.Mesh(new THREE.BoxGeometry(2.6, .12, .12).translate(0, .1, -1.5), black()), h = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.2, 5).rotateX(1).translate(0, .8, -.75), black()); o.add(r, h); }), hopper: () => stand(2.6, .22, black), starer: () => stand(1.8, .42, salt) };
  const stampMat = () => stampMat.m ??= new THREE.MeshBasicMaterial({ color: 0xb3150d, side: THREE.DoubleSide });
  function stand(h, r, m, more) { const o = new THREE.Group(); o.add(new THREE.Mesh(new THREE.ConeGeometry(r, h, 7).translate(0, h / 2, 0), m()), new THREE.Mesh(new THREE.SphereGeometry(r * .45, 8, 6).translate(0, h, 0), m())); more?.(o); o.traverse(q => q.castShadow = true); return { object: o, set() { } }; }
  function base(type, def, live) {
    const home = vec(def.pos), rig = G.chars.foe?.(type) || body[type](), object = rig.object, pos = object.position; pos.copy(home); pos.y = G.ground.height(pos.x, pos.z);
    const E = { type, pos, yaw: def.yaw || 0, home, moving: false, grounded: true, caught: false, state: 'idle', t: 0, speed: 0, dead: false, k: 0 }; let gone = 0;
    E.fall = () => { E.caught = true; E.state = 'caught'; E.t = 0; E.moving = false; G.fx.burst?.('salt', pos.clone(), { n: 20 }); };
    const ent = { object, ctl: E,
      step(dt) { E.t += dt; if (E.caught) { pos.y = Math.max(G.ground.height(pos.x, pos.z), pos.y - 14 * dt) - Math.max(0, E.t - .6) * .9 * dt; gone = E.t; if (E.t > 2.6 && !E.dead) { E.dead = true; F.list.delete(E); object.visible = false; } return; } if (G.game.state !== 'playing') { E.moving = false; return; } if (pos.distanceToSquared(G.player.pos) > 160 * 160) { E.moving = false; return; } live(E, dt); },
      frame() { object.rotation.y = E.yaw; rig.set({ state: E.state, t: E.t, k: E.k, speed: E.speed, moving: E.moving, look: G.player.pos, caught: E.caught ? clamp(gone / 1.2, 0, 1) : 0 }); },
      small: true, dispose() { F.list.delete(E); rig.dispose?.(); } };
    F.list.add(E); return { E, ent };
  }
  const go = (E, tx, tz, sp, dt, turn = 2.2) => { const dx = tx - E.pos.x, dz = tz - E.pos.z; E.yaw += clamp(diff(Math.atan2(dx, dz) - E.yaw), -turn * dt, turn * dt); E.speed = sp; E.moving = sp > 0; E.pos.x += Math.sin(E.yaw) * sp * dt; E.pos.z += Math.cos(E.yaw) * sp * dt; E.pos.y = G.ground.height(E.pos.x, E.pos.z); return Math.hypot(dx, dz); };

  // ---- scuffer
  G.spawners.scuffer = def => {
    const range = def.range ?? 28; let goal = null, think = 0, rub = 0, bend = 0, stiff = 0; const { E, ent } = base('scuffer', def, (E, dt) => {
      if ((think -= dt) <= 0) { think = .5; goal = null; let bd = 24 * 24; const p = G.line.points || []; for (let k = 0; k < p.length; k += 3) { const q = p[k]; if (q.air) continue; const d = (q.x - E.pos.x) ** 2 + (q.z - E.pos.z) ** 2; if (d < bd) { bd = d; goal = { x: q.x, z: q.z }; } } if (goal && Math.hypot(goal.x - E.home.x, goal.z - E.home.z) > range + 12) goal = null; }
      if ((stiff -= dt) > 0) { E.moving = false; E.speed = 0; return; }
      if (goal) { const near = Math.hypot(goal.x - E.pos.x, goal.z - E.pos.z) < 3; /* it bends first, one second, and only then the rake bites */ if (near && E.state !== 'rub') { E.state = 'rub'; bend = 1; G.events.emit('foe:tell', { type: 'scuffer', pos: E.pos.clone() }); } if (E.state === 'rub' && bend > 0) { bend -= dt; E.moving = false; E.speed = 0; return; } const x = goal.x + Math.sin(E.yaw) * 3, z = goal.z + Math.cos(E.yaw) * 3; go(E, x, z, E.state === 'rub' ? 1.6 : 1.2, dt); }
      else { E.state = 'walk'; const a = E.t * .12 + E.home.x; go(E, E.home.x + Math.sin(a) * range * .6, E.home.z + Math.cos(a * .7) * range * .6, 1.3, dt, 1); }
      if ((rub += dt) > .12 && E.state === 'rub') { rub = 0; v.set(E.pos.x - Math.sin(E.yaw) * 1.3, 0, E.pos.z - Math.cos(E.yaw) * 1.3); if (G.line.cutAt?.(v, 1.5)) G.events.emit('foe:rub', { pos: v.clone() }); }
    });
    // a ring closed round it: it stands up and looks, a moment too long
    const off = G.events.on('loop', e => { if (!E.caught && e.poly && inside(e.poly, E.pos.x, E.pos.z)) stiff = .9; }), d0 = ent.dispose; ent.dispose = () => { off(); d0(); }; return ent;
  };
  // ---- hopper
  G.spawners.hopper = def => {
    const range = def.range ?? 24; let from = null, to = null, air = 0, wait = 1 + Math.random(), want = null; const LEAP = 4.4, AIR = .9, h = base('hopper', def, (E, dt) => {
      if (!E.grounded) { air += dt / AIR; const k = Math.min(1, air); E.pos.lerpVectors(from, to, k); E.pos.y += Math.sin(k * Math.PI) * 3.4; E.k = k; if (k >= 1) { E.grounded = true; E.state = 'land'; E.moving = false; stamp(); wait = 1.4 + Math.random() * 1.2; E.pos.y = G.ground.height(E.pos.x, E.pos.z); } return; }
      if ((wait -= dt) > 0) return; const a = want ?? Math.atan2(E.home.x - E.pos.x, E.home.z - E.pos.z) + (Math.random() - .5) * (E.pos.distanceTo(E.home) > range ? .8 : 5); hop(E, a, want === null ? 2.2 + Math.random() * 1.8 : LEAP); want = null;
    }), E = h.E;
    function hop(E, a, d) { from = E.pos.clone(); to = new THREE.Vector3(from.x + Math.sin(a) * d, 0, from.z + Math.cos(a) * d); to.y = G.ground.height(to.x, to.z); if (Math.abs(to.y - from.y) > 5) to.copy(from); E.yaw = a; air = 0; E.grounded = false; E.state = 'hop'; E.moving = true; }
    // it sees the ring close. On its feet it is out of anything smaller than its leap; in the air it can only watch where it will come down.
    const off = G.events.on('loop', e => { if (E.caught || !E.grounded || !e.poly || !inside(e.poly, E.pos.x, E.pos.z)) return; let best = null, bd = 1e9; for (const q of e.poly) { const x = (q.x ?? q[0]) - E.pos.x, z = (q.z ?? q[1]) - E.pos.z, d = Math.hypot(x, z); if (d < bd) { bd = d; best = Math.atan2(x, z); } } if (bd + 1.2 < LEAP) { hop(E, best, Math.max(3.4, bd + 1.8)); G.events.emit('foe:tell', { type: 'hopper', pos: E.pos.clone() }); } else wait = Math.max(wait, 1.1); /* no way out: it stands and looks for one */ });
    // The stamp: where it lands the crust cracks in a ring as wide as its leap, the same thin red the giants' feet draw. Your loop outside the ring holds it, inside it steps out.
    const N = 40, W = LEAP, gp = new Float32Array((N + 1) * 6), geo = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(gp, 3), ix = []; for (let k = 0; k < N; k++) ix.push(k * 2, k * 2 + 2, k * 2 + 1, k * 2 + 1, k * 2 + 2, k * 2 + 3); geo.setAttribute('position', at); geo.setIndex(ix); const mark = new THREE.Mesh(geo, stampMat()); mark.frustumCulled = false; mark.visible = false; G.scene.add(mark);
    function stamp() { if (E.pos.distanceToSquared(G.player.pos) > 70 * 70) { mark.visible = false; return; } for (let k = 0; k <= N; k++) { const w = k / N * 6.2832, r = W + Math.sin(k * 7.3) * .06; for (const s of [0, 1]) { const q = r + (s ? .09 : -.09) * (1 + .5 * Math.sin(k * 3.1)), x = E.pos.x + Math.sin(w) * q, z = E.pos.z + Math.cos(w) * q, o = (k * 2 + s) * 3; gp[o] = x; gp[o + 1] = G.ground.height(x, z) + .05; gp[o + 2] = z; } } at.needsUpdate = true; mark.visible = true; G.events.emit('hopper:stamp', { pos: E.pos.clone(), r: W }); }
    const fr0 = h.ent.frame; h.ent.frame = (...q) => { fr0?.(...q); if (!E.grounded || E.caught) mark.visible = false; };
    const d0 = h.ent.dispose; h.ent.dispose = () => { off(); G.scene.remove(mark); geo.dispose(); d0(); }; return h.ent;
  };
  // ---- starer
  const seen = p => { const C = G.camera; v.copy(p).setY(p.y + 1).project(C); return Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.05 && v.z < 1; };
  G.spawners.starer = def => {
    const wakeR = def.range ?? 55; let cool = 0; const { ent } = base('starer', def, (E, dt) => {
      cool -= dt; const P = G.player, d = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z), watched = seen(E.pos); if (d > wakeR || watched || cool > 0) { E.state = watched ? 'still' : 'idle'; E.moving = false; E.speed = 0; if (d < wakeR && !watched) E.state = 'still'; return; }
      E.state = 'come'; go(E, P.pos.x, P.pos.z, 6.2, dt, 8); if (d < 1.1 && Math.abs(P.pos.y - E.pos.y) < 1.6 && !['salt', 'still', 'cine'].includes(P.state)) { cool = 5; P.touch(E.pos); G.events.emit('foe:touch', { type: 'starer', pos: E.pos.clone() }); }
    }); return ent;
  };
}
