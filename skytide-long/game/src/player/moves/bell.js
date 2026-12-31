// BELL OFF (Juno). See moves/index.js for the contract.
//   HOLD DROP: the bell stays and he pops out of it, small and light. In the leap it slams into the ground and stands there; running, he slides a quarter of a second and shoots out of it with the speed of the slide; standing, the same without speed. Only where it is steeper than about 25 degrees does he go on sliding in it, as in 1.0. A quick press is the drop of 1.0, to the digit.
//   WITHOUT IT: he jumps a little higher and fits through a hole of 1.1 m. He cannot throw at anything but his own bell.
//   THROW: he flies TO IT, from as far as he sees it, rings it, wears it, and it throws him up: the further he came, the higher. Whatever stands round it is broken by that.
//   DROP: IT comes TO HIM, through walls, and cracks what it meets on the way. No press is ever empty.
//   A place one only fits into without it (level.snug: [{ x0, x1, y0, y1, z0, z1, at }], Pim): from inside it comes to the mouth of the hole and waits there. Nobody can lock himself in.
//   level.stamp: 'air' (the Scales, Pip after Ada and Esme): WHERE THE PRESS BEGAN decides. Begun in the air it is a stamp, however long it is held; it only becomes 'leave your bell' if he then really stands there, still holding, for .4 s, on ground that does not move. Begun standing: as everywhere. So a pan that flings him never keeps his bell.
//   A place whose main verb is the stamp (level.stamp, the Rigging) is patient: there a firm press, or one held till he hits the ground, stamps and nothing more; the bell stays behind only if he goes on holding .45 s AFTER the blow, or .6 s standing (Ada, Hana)
//   It hums: creatures run after it. It weighs: plates and lifts feel it. It rides on whatever carries it. If it falls into nothing, it is back on his head.
import * as THREE from 'three';
export const T = { hold: .26, slam: .15, slow: 3.6, steep: .9, pop: 8.5, light: 1.12, see: 46, v0: 38, v1: 92, up: 1.15, far: 24, near: 5, come: 62, blast: 7, hum: 24 };
const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp;
export default function create(G) {
  const pos = V(), last = V(), local = V(), a = V(), b = V(), from = V(), P = () => G.player, offs = []; let mode = 'on', held = 0, armed = true, mover = null, vy = 0, k = 0, rung = 9, yaw = 0, t = 0, d0 = 0, stuck = 0, seen = false, seeT = 0, refuse = 0, dent = null, goal = null;
  // what he aims at when he has no bell on: his own bell, a gong that stands where he put it
  const target = { pos: V(), radius: .85, kind: 'gong', active: false, noAim: true, bounce: 1, own: true, onRing() { return { bounce: target.bounce }; }, onSlam() { } };
  const foes = (p, r, f) => { for (const e of G.combat?.enemies || []) if (!e.dead && e.target.pos.distanceTo(p) < r) f(e); };
  const wear = () => { mode = 'on'; k = 0; mover = null; target.active = false; const p = P(); p.bare = false; if (p.aimTarget === target) p.aimTarget = null; armed = false; held = 0; dent = null; };
  function leave(at, m) { mode = 'put'; pos.copy(at); yaw = P().yaw; mover = m || null; if (mover) { mover.object.updateMatrixWorld(true); local.copy(pos); mover.object.worldToLocal(local); } vy = 0; k = 0; rung = 9; held = 0; armed = false; dent = null; seen = true; const p = P(); p.bare = true; p.aimTarget = null; target.active = true; target.pos.copy(pos).y += .8; G.events.emit('bell:off', { pos: pos.clone(), mover }); }
  const visible = () => { a.set(P().pos.x, P().pos.y + .6, P().pos.z); b.copy(target.pos).sub(a); const l = b.length(); if (l > T.see) return false; const h = G.physics.raycast(a, b, l, m => m.userData.ghost || m.userData.oneWay); return !h || h.distance > l - 1.1; };
  const calm = () => G.game.level?.stamp === true, air = () => G.game.level?.stamp === 'air'; let flew = null, stood = 0, lastY = 0;
  const snug = () => { const q = P().pos, z = G.game.level?.snug?.find(z => q.x > z.x0 && q.x < z.x1 && q.y > z.y0 && q.y < z.y1 && q.z > z.z0 && q.z < z.z1); return z ? z.at : null; };
  // HE LEANS ON A WALL AND CALLS (Ada): the wide bell does not fit where the narrow boy stands. So room is looked for up to .6 m beside him, first where there is ground at the same height, never through a wall; null = there is really none (a low ceiling)
  const spot = V(), dir = V(), mid = V(); function space(K) {
    const q = P().pos; if (K.room()) return spot.copy(q); let any = null; for (const d of [.2, .35, .5, .62]) for (let i = 0; i < 12; i++) { const x = i * Math.PI / 6; dir.set(Math.sin(x), 0, Math.cos(x)); spot.copy(q).addScaledVector(dir, d); spot.y += .02; if (!K.room(spot) || G.physics.raycast(mid.set(q.x, q.y + .5, q.z), dir, d)) continue; const g = G.physics.groundAt(spot.x, q.y + .6, spot.z, 1.2); if (!P().grounded || g && Math.abs(g.point.y - q.y) < .45) return spot; any ??= spot.clone(); } return any && spot.copy(any);
  }
  const no = () => { refuse = .4; rung = 0; const q = P().pos; G.events.emit('bell:no', { pos: q.clone() }); G.audio?.sfx?.('clank', { pos: q, gain: .7 }); G.cam?.shake?.(.12, .18); };   // it answers all the same: it rattles where it stands, and he feels it
  function come(K) { const m = snug(); if (m && Math.hypot(pos.x - m[0], pos.y - m[1], pos.z - m[2]) < 1.2) { refuse = .4; rung = 0; G.events.emit('bell:no', { pos: pos.clone(), waits: true }); G.audio?.sfx?.('clank', { pos, gain: .4 }); return; } if (!m && !space(K)) return no(); mode = 'come'; t = 0; mover = null; last.copy(pos); G.events.emit('bell:come', { pos: pos.clone() }); }
  function fly(K) { mode = 'fly'; t = 0; stuck = 0; from.copy(P().pos); d0 = from.distanceTo(pos); K.lift(); K.set('zip'); K.end(); K.C.state = 'latched'; K.C.target = target; G.events.emit('player:zip', { target, from: from.clone(), to: pos.clone(), own: true }); }
  const M = {
    get off() { return mode !== 'on'; }, get small() { return mode === 'put' || mode === 'fly'; }, get flying() { return mode === 'fly'; }, get mode() { return mode; }, get bellAt() { return mode === 'on' ? null : at; }, get mover() { return mode === 'put' ? mover : null; }, target,
    aim() { return mode === 'put' && seen && P().pos.distanceTo(pos) > 1.6 ? target : null; },
    // creatures hear it hum, unless he himself stands before their nose
    lure(p) { return mode === 'put' && p.distanceTo(pos) < T.hum && p.distanceTo(P().pos) > 2.6 ? pos : null; },
    start() { wear(); G.targets.add(target); offs.push(
      G.events.on('ring', e => { dent = null; if (mode !== 'on' || e.kind !== 'slam' || e.target || !G.input.slam.down || !armed || air() && flew) return; if (held > T.slam && !calm()) return leave(e.pos, e.mover);
        dent = { p: e.pos.clone(), m: e.mover || null, t: held }; if (dent.m) { dent.m.object.updateMatrixWorld(true); dent.m.object.worldToLocal(dent.p); } }),   // out of a very low leap it lands before it is decided: remember where, and ask again
      G.events.on('player:jump', () => { if (mode === 'put') P().vel.y *= T.light; }), G.events.on('player:respawn', wear), G.events.on('player:death', wear)); },
    end() { wear(); for (const f of offs.splice(0)) f(); G.targets.remove?.(target); },
    step(dt, on, K) {
      const p = P(), I = G.input; rung += dt; refuse -= dt; if (!I.slam.down) { flew = null; stood = 0; } else { flew ??= !p.grounded; stood = p.grounded && Math.abs(p.pos.y - lastY) < .15 * dt ? stood + dt : 0; } lastY = p.pos.y; if (!I.slam.down) { held = 0; armed = true; dent = null; } else if (armed && !I.slam.quick) held += dt;   /* a drop from a pull button (Y, LB) never leaves the bell, however long it is held (Esme, input.js settle) */
     
      if (dent && held > (calm() ? dent.t + .45 : T.slam)) { const { p: q, m } = dent; dent = null; if (mode === 'on' && on && armed) { if (m) { m.object.updateMatrixWorld(true); m.object.localToWorld(q); } leave(q, m); } }
      if (mode === 'on') { if (on && p.grounded && (air() && flew ? stood > .4 : held > (calm() ? (dent ? dent.t + .45 : .6) : T.hold)) && (p.state !== 'slide' || p.speed < T.slow || p.groundNormal.y > T.steep)) { const m = p.groundMover; leave(p.pos, m); K.lift(); p.vel.y = T.pop; K.sure = .5; K.set('bounce'); G.events.emit('ring', { pos: pos.clone(), radius: 3, power: .45, chain: 0, kind: 'put', target: null, dir: a.set(0, -1, 0).clone() }); } return false; }
      k = Math.min(1, k + dt * 6);
      if (mode === 'put') {
        // it stands on what carries it; nothing there any more: it falls; into nothing: it is back on his head
        if (mover && mover.enabled !== false) { pos.copy(local); mover.object.localToWorld(pos); } else { mover = null; const g = G.physics.raycast(a.set(pos.x, pos.y + .5, pos.z), b.set(0, -1, 0), .54 - Math.min(0, vy) * dt); if (g) { pos.y = g.point.y; vy = 0; if (g.mover) { mover = g.mover; local.copy(pos); mover.object.worldToLocal(local); } } else { vy = Math.max(-30, vy - 40 * dt); pos.y += vy * dt; } }
        target.pos.copy(pos).y += .8; if (pos.y < (G.game.level?.killY ?? -50) + 2) { wear(); K.refill(); return false; }
        if ((seeT -= dt) <= 0) { seeT = .06; seen = visible(); }
        if (on && I.throw.buffer > 0) { I.throw.buffer = 0; if (p.pos.distanceTo(pos) < 1.7) { wear(); K.refill(); p.vel.y = Math.max(p.vel.y, T.pop); K.lift(); K.sure = .5; K.set('bounce'); rung = 0; } else if (visible()) fly(K); else come(K); }
        else if (on && armed && I.slam.buffer > 0) { I.slam.buffer = 0; armed = false; come(K); }
        if (mode === 'put') { I.slam.buffer = 0; return false; }
      }
      if (mode === 'come') { t += dt; goal = snug(); if (goal) a.set(goal[0], goal[1], goal[2]).sub(pos); else a.set(p.pos.x, p.pos.y + .3, p.pos.z).sub(pos); const l = a.length(), s = (T.come + t * 60) * dt; foes(b.copy(pos).setY(pos.y + .7), 1.7, e => e.target.onSlam?.({ pos, dir: a, kind: 'bell' })); if (goal && l <= s + .4) { pos.set(goal[0], goal[1] + .02, goal[2]); mode = 'put'; vy = 0; mover = null; rung = 0; target.pos.copy(pos).y += .8; seeT = 0; G.events.emit('bell:waits', { pos: pos.clone() }); return false; } if (l <= s + .4) { const q = space(K); if (q) p.pos.copy(q); else { mode = 'put'; vy = 0; mover = null; no(); return false; } wear(); K.refill(); if (!p.grounded) { p.vel.y = Math.max(p.vel.y, 6.5); K.sure = .4; } rung = 0; G.events.emit('bell:on', { pos: p.pos.clone(), came: true }); } else pos.addScaledVector(a, s / l); return false; }
      if (mode === 'fly') {
        if (p.state !== 'zip') { mode = 'put'; return false; }   // something has knocked him out of the way
        t += dt; if (mover) { pos.copy(local); mover.object.localToWorld(pos); } target.pos.copy(pos).y += .8; p.stateTime = t; a.copy(pos).setY(pos.y + .25).sub(p.pos); const l = a.length(), v = Math.min(T.v1, T.v0 + t * 260), s = v * dt; K.C.state = 'latched'; K.C.pos.copy(target.pos);
        if (l > s + .7) { from.copy(p.pos); p.vel.copy(a).multiplyScalar(v / l); K.face(a.x, a.z); K.sweep(dt, true); stuck = p.pos.distanceTo(from) < s * .25 ? stuck + 1 : 0; if (stuck < 5 && t < 1.2) return true; K.set('air'); p.vel.multiplyScalar(.15); mode = 'put'; come(K); return true; }
        // DONG
        p.pos.copy(pos).y += .3; const far = clamp((d0 - T.near) / (T.far - T.near), 0, 1); target.bounce = 1 + far * T.up; wear(); p.vel.setY(0); const n = a.set(p.vel.x, 0, p.vel.z).length(); p.vel.multiplyScalar(n > 12 ? 12 / n : 1); K.ring(target, 'bell'); rung = 0; foes(b.copy(pos).setY(pos.y + .8), T.blast, e => far > .1 ? e.smash?.() : e.target.onSlam?.({ pos, dir: a, kind: 'bell' })); G.events.emit('bell:on', { pos: pos.clone(), far, d: d0 }); return true;
      }
      return false;
    },
    frame() { if (G.chars?.tolly && !G.chars.small) G.chars.tolly.bare = mode === 'on' ? 0 : 1; },
  };
  const at = { pos, get yaw() { return yaw; }, get k() { return k; }, get ring() { return rung; }, get mode() { return mode; }, get seen() { return seen; } }; return M;
}
