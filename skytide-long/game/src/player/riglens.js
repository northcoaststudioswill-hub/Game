// THE LENS IN THE WOOD OF MASTS (Juno). camera.js asks this only where a level says  lens: 'rigging'; everywhere else nothing of it runs.
//   He stands low in the picture, the horizon about its middle, the great mast with Finch's lamp in it as often as the way allows. Only where he has just been set down and has not touched anything yet does it turn to the mast, just far enough, slowly. Whoever waits has his picture to himself: nothing wanders off, not even when a buoy turns the wind (guest 8).
//   When the wind turns it opens for a breath and looks on to what he could take now: the nearest arm, hoop or full sail before him.
//   Hanging in a hoop or carried round on a yard the picture does not turn with him: the world turns, he moves in it.
//   THE THUMB COMES FIRST: while the stick is held the picture turns by itself no faster than a hand can follow without noticing (T.hand on his feet, T.air in the air), whoever wants it: following, looking on, dodging a wall. Let go, and it is as free as in 1.0.
//   ON THE SHIPS the glass never stands in a hull: rails, cabins and steps are climbed over, the view is not turned for them. Where no height is free (hold, cabin) it comes nearer; only if there is really no room, and he stands still, does it look for the open side.
//   What hangs loose between the lens and him (the boarding net) is not drawn; from a beam's end right before the glass it steps away.
//   Masts and yards never push it in; the wood opens round him by itself (skSee).
import * as THREE from 'three';
export const T = { hand: .19, air: .5, tight: .9 };   // radians a second
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)), soft = k => k * k * (3 - 2 * k), H = Math.hypot;
export default function create(G) {
  const next = new THREE.Vector3(), c = new THREE.Vector3(), out = { pitch: .16, dist: 11, tilt: 0, fov: 0, turn: 0, rate: 24, hold: false, look: new THREE.Vector3(), pull: new THREE.Vector3(), w: 0, push: new THREE.Vector3() };
  let on = false, fresh = true, since = 9, has = false, slam = 9, tilt = .1, air = 0, still = 0, w = 0, home = 0, hang = 0, rest = 0, purse = .5, gate = null, stick = 0, climb = 0, cap = 99, want = 0, wcap = 99, wturn = 0, tick = 0, moved = false;
  G.events.on('wind:turn', e => { if (on && e?.by !== 'buoy') { since = 0; has = false; } }); G.events.on('ring', e => { if (on && e.kind === 'slam') slam = 0; });
  // what he could take now: tips of the arms as they will stand, hoops on them, sails that are full, gongs
  function choose(plan, p, yaw) {
    const s = G.wind?.along ? 0 : 1, sp = H(p.vel.x, p.vel.z), f = sp > 3 ? Math.atan2(p.vel.x, p.vel.z) : yaw; let best = 1e9; has = false;
    const ask = (x, y, z, plus = 0) => { const dx = x - p.pos.x, dy = y - p.pos.y, dz = z - p.pos.z, d = H(dx, dz); if (d < 5 || d > 24 || dy < -9 || dy > 13) return; const a = Math.abs(wrap(Math.atan2(dx, dz) - f)); if (a > 1.5) return; const q = d * .5 + a * 8 + Math.abs(dy) * .4 + plus; if (q < best) { best = q; has = true; next.set(x, y, z); } };
    for (const y of plan.YARDS || []) { if (H(p.pos.x - y.pos[0], p.pos.z - y.pos[2]) < 10 && Math.abs(p.pos.y - y.pos[1]) < 1.5) continue; for (const d of y.arms) if (Math.abs(d) > 3) { const e = plan.endOf(y, s, d === y.arms[1] ? -d : d); ask(...e); } for (const h of y.hang || []) { const e = plan.endOf(y, s, h.d); ask(e[0], e[1] - h.drop, e[2], -3); } }
    for (const q of plan.SAILS || []) if (q.wind === s) ask(...q.pos, -1); for (const q of plan.HOOPS || []) ask(...q.pos, -2); for (const q of plan.GONGS || []) ask(...q.pos, 1);
  }
  // a mast close before the lens is a wall in the picture: the lens steps aside, always to the side it is already on
  function aside(plan, pos, yaw, real) {
    const rx = -Math.cos(yaw), rz = Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw); let x = 0; for (const m of plan.MASTS || []) { if (pos.y < m[2] || pos.y > m[3]) continue; const dx = m[0] - pos.x, dz = m[1] - pos.z, f = dx * fx + dz * fz, s = dx * rx + dz * rz, wide = m[4] + 1.9 + Math.max(0, f) * .3; if (f < -.8 || f > 6.5 || Math.abs(s) > wide) continue; const k = (wide - Math.abs(s)) * clamp((6.5 - f) / 2.5, 0, 1) * clamp((f + .8) / .8, 0, 1); if (k > Math.abs(x)) x = s > 0 ? -k : k; }
    // a beam's end or a hoop right before the glass fills the picture: up over it, or down under it, whichever side the lens is already on
    let y = 0; for (const o of G.wind?.things || []) { if (o.angle == null || !o.pos || Math.abs(o.pos.y - pos.y) > 3) continue; const q = (plan.YARDS || []).find(q => Math.abs(q.pos[0] - o.pos.x) < .1 && Math.abs(q.pos[2] - o.pos.z) < .1 && Math.abs(q.pos[1] - o.pos.y) < .1); if (!q) continue;
      const ax = Math.sin(o.angle), az = Math.cos(o.angle), k = clamp((pos.x - o.pos.x) * ax + (pos.z - o.pos.z) * az, -(q.arms[1] || 0), q.arms[0]), dx = o.pos.x + ax * k - pos.x, dz = o.pos.z + az * k - pos.z, f = dx * fx + dz * fz, d = H(dx, dz); if (d > 3.4 || f < -1.2) continue; const up = pos.y - (o.pos.y - .25), need = 1.9 * clamp((3.4 - d) / 1.4, 0, 1) - Math.abs(up); if (need > Math.abs(y)) y = up >= 0 ? need : -need; }
    c.set(rx * x, y, rz * x); out.push.lerp(c, fresh ? 1 : 1 - Math.exp(-5 * real)); return out.push;
  }
  // how far it may turn by itself in this picture; Infinity = as in 1.0
  function leash(p, real, room) { const h = Math.abs(G.input.move.x) + Math.abs(G.input.move.y) > .25; stick = h ? .25 : Math.max(0, stick - real); if (!stick || G.rigging?.flying || G.rigging?.carried) return Infinity; return (room < 3 ? T.tight : p.grounded ? T.hand : T.air) * real; }
  const SIGNS = [[-2.7, 3, 107], [2.6, 3, 87.6]]; let plan0 = null;   // the two painted signs on the tender: whoever stands behind one is seen over it
  const c0 = new THREE.Vector3(), dv = new THREE.Vector3(), open = m => !(m.name || '').startsWith('ship-solid') || m.userData.ghost;
  // how much of the arm is free from him outwards, at this angle; a thin ray and one on each side of it
  function arm(p, y, q, D) { let f = D; const cq = Math.cos(q), sx = Math.sin(y), cz = Math.cos(y); for (const w of [0, -.35, .35]) { c0.set(p.pos.x - cz * w * .6, p.pos.y + .68, p.pos.z + sx * w * .6); dv.set(p.pos.x - sx * cq * D - cz * w, p.pos.y + 1.35 + Math.sin(q) * D, p.pos.z - cz * cq * D + sx * w).sub(c0); const l = dv.length(), g = G.physics.raycast(c0, dv.divideScalar(l), l, open); if (g) f = Math.min(f, g.distance); }
    for (const [x, y0, z] of plan0?.SIGNS || SIGNS) { const dz = -cz * cq * D, k = (z - p.pos.z) / dz; if (k > 0 && k < 1) { const xx = p.pos.x - sx * cq * D * k, yy = p.pos.y + .8 + (Math.sin(q) * D + .55) * k; if (Math.abs(xx - x) < 1.6 && yy > y0 + .7 && yy < y0 + 2.45) f = Math.min(f, Math.max(.5, k * D)); } } return f; }
  function ship(plan, p, yaw, real, D, base) {
    if (tick-- <= 0 || fresh) { tick = 2; plan0 = plan; want = 0; wcap = 99; wturn = 0; const on = (plan.SHIPS || []).some(s => H(p.pos.x - s.pos[0], p.pos.z - s.pos[1]) < s.L / 2 + 6) && p.pos.y < 13;
      if (on) { let best = -1, bq = 0, bf = 0; for (let q = base; q < 1.07; q += .1) { const f = arm(p, yaw, q, D); const full = f >= D - .05, v = (full ? D + .6 : f) - (q - base) * 7; if (v > best) { best = v; bq = q; bf = full ? 99 : f - .4; } if (full) break; }
        want = bq - base; wcap = bf; if (bf < 3) { let far = Math.max(3, bf + 1); for (const a of [.5, -.5, 1, -1, 1.5, -1.5, 2.1, -2.1, 2.8]) { const f = Math.max(arm(p, yaw + a, base, 6), arm(p, yaw + a, base + .4, 6)) - .4 - Math.abs(a) * .3; if (f > far) { far = f; wturn = a; } } wcap = Math.max(1.6, bf); } } }
    const e = r => fresh ? 1 : 1 - Math.exp(-r * real); climb += (want - climb) * e(want > climb ? 8 : 2); cap = wcap < cap ? cap + (wcap - cap) * e(12) : Math.min(wcap, cap + 7 * real);
  }
  // the boarding net: a sheet between two poles with two sides going back. Down, and between the glass and him: it is not drawn
  function loose(plan, p, pos) {
    const N = plan.GATE; if (!N) return; if (!gate?.parent?.parent) { gate = null; for (const e of G.entities || []) if (e.gate && e.object) gate = e.object.children[0]; } if (!gate) return;
    const inn = (x, z) => Math.abs(x) < N.x && z < N.z && z > N.z - N.back - 14, a = inn(p.pos.x, p.pos.z), b = inn(pos.x, pos.z); gate.visible = a === b || pos.y > N.y1 && p.pos.y > N.y1;
  }
  return {
    out, leash, loose, aside, reset() { fresh = true; since = slam = 9; moved = false; w = hang = 0; climb = 0; cap = 99; tick = 0; }, get on() { return on; }, set on(v) { on = v; },
    step(plan, p, yaw, real, idle) {
      const e = r => fresh ? 1 : 1 - Math.exp(-r * real), sp = H(p.vel.x, p.vel.z), cam = G.camera, vh = cam.fov * Math.PI / 360, hh = Math.atan(Math.tan(vh) * cam.aspect); since += real; slam += real; out.turn = 0;
      const mv = p.groundMover, yard = mv && [...(G.wind?.things || [])].find(o => o.mover === mv), riding = !!yard?.s && Math.abs(yard.s.v) > .4 || slam < .8 && since < .8, swing = p.state === 'swing'; out.hold = riding || swing;
      home += ((G.rigging?.flying ? 1 : 0) - home) * e(1.5); if (G.rigging?.flying) { out.turn = wrap(p.yaw - yaw) * e(1.4); out.hold = true; }
      air += ((p.grounded ? 0 : 1) - air) * e(p.grounded ? 3 : 1.6);
      // hanging: half of the look rests on the hoop
      const hoop = swing ? G.move?.on : null; hang += ((hoop ? 1 : 0) - hang) * e(5); if (hoop) out.pull.copy(hoop.pos); out.w = hang * .5; out.rate = riding ? 7 : 24;
      // a breath after the wind has turned
      if (since > .04 && since < 1.2 && !has) choose(plan, p, yaw); const go = since < 1.15 && !G.rigging?.flying ? 1 : 0; w += (go - w) * e(go ? 6 : 2.2); out.fov = 7 * w; c.set(0, 0, 0);
      if (has && w > .02) { c.copy(next).sub(p.pos); const d = c.length(), a = wrap(Math.atan2(c.x, c.z) - yaw), over = Math.abs(a) - hh * .62; if (go && over > 0 && idle > .5 && !G.rigging?.flying) out.turn += Math.sign(a) * Math.min(over, clamp(over * 4, 0, 1.3) * real); c.multiplyScalar(Math.min(.3, 4 / d) * w); }
      out.look.lerp(c, e(6));
      // the great mast, and on it the lamp
      const L = plan.NESTS?.find(n => n.id === 'finch')?.pos || [0, 76, 0], dx = L[0] - cam.position.x, dz = L[2] - cam.position.z, far = H(dx, dz), a = wrap(Math.atan2(dx, dz) - yaw), near = clamp((far - 8) / 12, 0, 1), seen = clamp((hh - Math.abs(a)) / .15, 0, 1) * near;
      still = p.grounded && sp < 1 && Math.abs(G.input.move.x) + Math.abs(G.input.move.y) < .1 ? still + real : 0; rest += ((still > .6 ? 1 : 0) - rest) * e(still > .6 ? 1.6 : 3); const over = Math.abs(a) - hh * .72;
      if (stick || idle < 1) moved = true; if (!moved && still > .7 && near > .5 && over > 0 && since > 1.2) out.turn += Math.sign(a) * Math.min(over, clamp(over * 1.6, .05, .7) * clamp((still - .7) * 1.5, 0, 1) * real);
      // running or flying it may lean towards the mast a little, out of a purse that only fills again with the metres he covers: whoever holds forward is never led in a circle
      else if (still === 0 && idle > 1.2 && since > .5 && !out.hold && home < .1 && near > .3 && over > 0 && over < .9 && purse > 0) { const q = Math.min(over, purse, .55 * real); purse -= q; out.turn += Math.sign(a) * q; }
      purse = Math.min(.5, purse + Math.min(sp, 14) * .011 * real);
      const pitch = .17 + .05 * air * (p.vel.y < -4 ? 1 : 0) + .1 * home, base = .13 - .06 * air, up = Math.atan2(L[1] + 3 - cam.position.y, far) - (vh - .07) + pitch - base;
      ship(plan, p, yaw, real, 11, pitch); if (wturn && !stick && idle > .8) out.turn += Math.sign(wturn) * Math.min(Math.abs(wturn), 1.5 * real);
      tilt += (base + clamp(up, 0, .15 + .11 * rest) * seen * (1 - .5 * air) - .06 * home - tilt) * e(2.4); out.tilt = tilt; out.pitch = pitch; out.climb = climb; out.dist = Math.min(cap, 11 + 2.4 * w + 4 * home); out.tight = cap < 10; fresh = false; return out;
    },
  };
}
