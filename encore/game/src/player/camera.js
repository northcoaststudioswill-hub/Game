// The camera indoors at 18 m/s. forward = (sin yaw, 0, cos yaw). Low and close when charging, sees over shelves, never inside anything. Owned by Juno.
import * as THREE from 'three';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)), V = () => new THREE.Vector3(), lerp = (a, b, t) => a + (b - a) * t;
const DIST = 8.8, PITCH = .4, EYE = 1.55, SKIN = .34, VIEW = [[-.9, .25], [-.5, .4], [.5, .4], [.9, .25]];
const UPV = new THREE.Vector3(0, 1, 0);
export default function create(G) {
  const look = V(), lead = V(), dir = V(), tmp = V(), off = V(), right = V(), up = V(), camPos = V(), camLook = V(), org = V(), hs = V(), hd = V(), wn = V(), fp = V(), fl = V();
  let yaw = Math.PI, pitch = PITCH, dist = DIST, room = 99, idle = 9, baseY = 0, lookY = 0, trauma = 0, traumaT = .3, fovKick = 0, fov = 64, pk = 0, lift = 0, swing = 0, side = 1, press = 0, recen = 0, foc = null, fw = 0, orbit = 0, roll = 0, fast = 0, zone = null, foe = null, lastFoe = null, fightK = 0, recY = null, low = 0;
  const skip = m => m.userData.camIgnore || m.userData.ghost;
  // share of the arm that is free at this angle (1 = clear view of the bull)
  function armHit(y, q) { q = Math.min(1.3, q); const cq = Math.cos(q), sn = Math.sin(y), cs = Math.cos(y); let f = 1; for (let i = -1; i < 2; i++) { const w = i * SKIN * 1.3; hs.set(org.x - cs * w, org.y, org.z + sn * w); hd.set(camLook.x - sn * cq * dist, camLook.y + Math.sin(q) * dist - .3, camLook.z - cs * cq * dist).sub(org); const l = hd.length(), g = G.physics.raycast(hs, hd, l, skip); if (g && (i === 0 || g.distance > 1)) f = Math.min(f, g.distance / l); } return f; }
  const cam = {
    override: null,                                          // a story scene may set {pos, look, fov} to own the picture
    get yaw() { return yaw; }, set yaw(v) { yaw = wrap(v); }, get pitch() { return pitch; }, get cinematic() { return cam.override ? 'story' : foc ? 'focus' : null; },
    snap() { const p = G.player; yaw = p.yaw; pitch = PITCH; baseY = lookY = p.pos.y; lead.set(0, 0, 0); look.copy(p.pos); dist = DIST; room = 99; lift = press = pk = trauma = fw = 0; wn.set(0, 0, 0); foc = null; idle = 9; cam.frame(0, 1 / 60); },
    shake(a = .3, t = .3) { trauma = Math.min(1, Math.max(trauma, a)); traumaT = t; }, kick(f = 5) { fovKick = Math.max(fovKick, f); }, recenter() { recen = .5; pk = 0; recY = null; },
    swing(y, time = .5) { if (idle > .25) { recen = time; recY = y; } },          // turn to a given heading unless the player is looking round himself
    // look at pos from `dist` away and `height` above, for `time` s (0 = until release). yaw = view direction.
    focus({ pos, dist: d = 12, height = 4, time = 2, yaw: y = yaw }) { foc = { pos, d, height, left: time || Infinity, y }; }, release() { foc = null; }, levelStart() { foc = null; fw = 0; cam.override = null; },
    frame(dt, real) {
      const p = G.player, st = G.game.state, c = G.camera; if (st === 'paused') return; if (cam.override) { const o = cam.override; c.position.copy(o.pos); c.up.set(0, 1, 0); c.lookAt(o.look); if (o.fov && Math.abs(c.fov - o.fov) > .01) { c.fov = o.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); return; }
      const e = r => 1 - Math.exp(-r * real), I = G.input, man = Math.abs(I.look.x) + Math.abs(I.look.y) > 1e-4, ctl = st === 'playing' || st === 'dead', sp = p.speed, drawY = p.pos.y + (p.visualOffset || 0), cup = p.cup?.held;
      if (st === 'title') { orbit += real; yaw = wrap((G.game.level?.spawn?.yaw ?? Math.PI) + Math.sin(orbit * .1) * .35); }
      if (man && ctl) { yaw = wrap(yaw - I.look.x); pk += I.look.y; idle = 0; recen = 0; } else idle += real; if (recen > 0) { recen -= real; yaw = wrap(yaw + wrap((recY ?? p.yaw) - yaw) * e(recY === null ? 11 : 7)); if (recen <= 0) recY = null; }
      zone = null; for (const z of G.game.level?.cameraZones || []) if (z.min && p.pos.x > z.min.x && p.pos.x < z.max.x && p.pos.y > z.min.y && p.pos.y < z.max.y && p.pos.z > z.min.z && p.pos.z < z.max.z) { zone = z; break; }
      org.set(p.pos.x, drawY + 1.25, p.pos.z); fast += (clamp((sp - 9.5) / 8.5, 0, 1) - fast) * e(3);
      // ---- a fight: see the nearest foe over the bull's back, turn gently to keep him in the picture
      foe = null; if (st === 'playing' && G.foes?.fight) { let bd = 17; for (const f of G.foes.list) { if (f.dead || Math.abs(f.pos.y - p.pos.y) > 3) continue; const d = Math.hypot(f.pos.x - p.pos.x, f.pos.z - p.pos.z) - (f === lastFoe ? 2 : 0); if (d < bd) { bd = d; foe = f; } } lastFoe = foe; } fightK += ((foe ? 1 : 0) - fightK) * e(foe ? 2.6 : 1.4);
      if (foe && idle > .7 && zone?.yaw == null) { const fx = foe.pos.x - p.pos.x, fz = foe.pos.z - p.pos.z, fd = Math.hypot(fx, fz); if (fd > 2.5) { const er = wrap(Math.atan2(fx, fz) - yaw), a = Math.abs(er); if (a > .3) yaw = wrap(yaw + Math.sign(er) * Math.min(a - .3, lerp(1.5, 1.05, fast)) * clamp((idle - .7) * 2, 0, 1) * clamp((fd - 2.5) / 3, 0, 1) * real * 1.25); } }
      // ---- turning: behind the run; at a charge it follows quickly because he cannot turn on the spot
      const vyaw = p.state === 'drift' ? p.yaw : Math.atan2(p.vel.x, p.vel.z); if (zone?.yaw != null) { if (idle > 1) yaw = wrap(yaw + wrap(zone.yaw - yaw) * e(1.6)); }
      else if (!foe && ctl && sp > 2 && idle > lerp(.9, .35, fast) && !['clonk', 'hurt', 'dead', 'cine', 'skid', 'butt', 'kick'].includes(p.state)) {
        const err = wrap(vyaw - yaw), a = Math.abs(err), w = a < 2.3 ? Math.sin(Math.min(a, 1.571)) : clamp((2.9 - a) / .6, 0, 1), sg = Math.sign(err), rate = lerp(.95, 2.3, fast) * (p.state === 'drift' ? 1.25 : 1) * Math.min(1, sp / 8) * (p.grounded ? 1 : .6); if (fast > .3 || armHit(yaw + sg * .3, pitch + .32) >= .97) yaw = wrap(yaw + sg * Math.min(a, w * rate * clamp((idle - .35) * 2.5, 0, 1) * real));
      }
      // ---- height
      if (p.grounded) baseY = drawY; else if (drawY < baseY - .4) baseY = drawY + .4; else if (drawY > baseY + 3) baseY = drawY - 3; lookY += (baseY - lookY) * e(!p.grounded && p.vel.y < -8 ? 14 : 8);
      const falling = !p.grounded && p.vel.y < -13, want = (zone?.pitch ?? PITCH) - fast * .13 + (falling ? .2 + clamp((-p.vel.y - 18) / 12, 0, 1) * .3 : 0) + (cup ? .08 : 0) + fightK * .13; if (idle > 2) pk *= Math.exp(-1.2 * real * Math.min(1, sp / 6)); pk = clamp(pk, -.75, .8); if (st === 'title') pitch = .14; else pitch += (clamp(want + pk, -.3, 1.25) - pitch) * e(man ? 30 : 3.4);
      // ---- where to look: ahead of the horns
      tmp.set(p.vel.x, 0, p.vel.z); if (sp > .1) tmp.multiplyScalar(lerp(.12, .2, fast)); lead.lerp(tmp, e(3)); look.x += (p.pos.x - look.x) * e(24); look.z += (p.pos.z - look.z) * e(24); if (foe) { off.copy(foe.pos).sub(p.pos).setY(0); const l = off.length(); lead.addScaledVector(off, Math.min(.05, 1.2 / (l || 1)) * fightK * e(6)); }
      camLook.set(look.x + lead.x, lookY + EYE + (drawY - lookY) * .35, look.z + lead.z);
      { tmp.set(p.pos.x, camLook.y, p.pos.z); off.copy(camLook).sub(tmp); const l = off.length(); if (l > .05) { const g = G.physics.raycast(tmp, off, l + .4, skip); if (g) camLook.copy(tmp).addScaledVector(off.normalize(), Math.max(0, g.distance - .4)); } }
      dist += ((zone?.dist ?? DIST) * (1 - fast * .1) * (cup ? .82 : 1) * (1 + fightK * .24) * (st === 'title' ? .9 : 1) - dist) * e(3);
      // ---- something behind us: rise over it, or swing to the open side
      // a low roof (the glasshouse): duck under it and look along, instead of being pushed onto his back
      const lid = G.physics.raycast(org, UPV, 3.4, skip); low += ((lid ? 1 : 0) - low) * e(lid ? 9 : 4);
      let wantLift = 0, turn = 0; if (st !== 'title' && low < .5) { const n = armHit(yaw, pitch); if (n < .97) { let i = 1; for (; i < 5; i++) if (armHit(yaw, pitch + i * .14) >= .97) break; if (i < 5) wantLift = i * .14; if (i > 3) { let best = n + .1; for (const a of [.25, .5, .8, 1.2]) { for (const s of side >= 0 ? [1, -1] : [-1, 1]) { const f = armHit(yaw + a * s, pitch + .14); if (f > best + .08) { best = f; turn = a * s; } } if (best >= .97) break; } if (turn && best > .6) wantLift = .14; else if (i === 5) wantLift = Math.min(.75, 1.2 - pitch); } } }
      if (turn && idle > .35 && zone?.yaw == null) { side = Math.sign(turn); swing = Math.min(2.6, swing + real * 11); yaw = wrap(yaw + side * Math.min(Math.abs(turn), swing * real)); } else swing = Math.max(0, swing - real * 8); lift += (wantLift - lift) * e(wantLift > lift ? 11 : 1.8);
      const vp = lerp(Math.min(1.35, pitch + lift), clamp(pk, -.1, .1) + .07, low), cp = Math.cos(vp), sy = Math.sin(yaw), cy = Math.cos(yaw); dir.set(-sy * cp, Math.sin(vp), -cy * cp); right.set(-cy, 0, sy); up.crossVectors(right, dir).multiplyScalar(-1); camPos.copy(camLook).addScaledVector(dir, dist); off.copy(camPos).sub(org); const full = off.length(); off.divideScalar(full);
      const w0 = G.physics.raycast(org, off, full, skip); if (w0 && w0.distance < 5 && Math.abs(w0.normal.y) < .7) wn.lerp(w0.normal, e(14)); else wn.multiplyScalar(Math.exp(-2 * real)); const wl = wn.length(); if (wl > .02) { hd.copy(wn).divideScalar(wl); off.addScaledVector(hd, Math.max(0, .34 - off.dot(hd)) * Math.min(1, wl * 1.2)).normalize(); }
      let free = full, blocked = false; for (let i = 0; i < 5; i++) { const a = i === 1 ? SKIN : i === 2 ? -SKIN : 0, b = i === 3 ? SKIN : i === 4 ? -SKIN : 0; tmp.copy(org).addScaledVector(right, a).addScaledVector(up, b); const g = G.physics.raycast(tmp, off, full + SKIN, skip); if (g) { const d = Math.max(.7, g.distance - SKIN); if (i === 0) blocked = true; if (i === 0 || d > 1.4) free = Math.min(free, d); } }
      room = free < room ? (blocked ? free : room + (free - room) * e(16)) : room + (free - room) * e(3.4); if (free >= full - .01 && Math.abs(full - room) < .15) room = full;
      if (room < 3 && ctl && low < .5) { let by = 0, bq = 0, bc = 1e9; for (const q of [.35, .75, 1.15]) for (const a of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3]) { const k = Math.abs(a) + Math.abs(q - vp) * .8; if (k < bc && armHit(yaw + a, q) * full > 4.8) { bc = k; by = a; bq = q; } } if (bc < 1e9) { yaw = wrap(yaw + clamp(by, -7 * real, 7 * real)); lift += clamp(bq - vp, -5 * real, 5 * real); } }
      camPos.copy(org).addScaledVector(off, Math.min(room, full)); const near = G.physics.capsule(tmp.set(camPos.x, camPos.y - SKIN, camPos.z), SKIN * .9, SKIN * 2); if (near && near.push.lengthSq() < 1) camPos.add(near.push);
      if (foc) { foc.left -= real; if (foc.left <= 0) foc = null; else { fl.copy(foc.pos); fp.set(fl.x - Math.sin(foc.y) * foc.d, fl.y + foc.height, fl.z - Math.cos(foc.y) * foc.d); tmp.copy(fp).sub(fl); const l = tmp.length(), g = G.physics.raycast(fl, tmp, l, skip); if (g && g.distance > 3) fp.copy(fl).addScaledVector(tmp.normalize(), g.distance - .4); } } fw = clamp(fw + (foc ? 1 : -1) * real * 1.5, 0, 1); if (fw > 0) { const k = fw * fw * (3 - 2 * fw); camPos.lerp(fp, k); camLook.lerp(fl, k); }
      c.position.copy(camPos); c.up.set(0, 1, 0); c.lookAt(camLook);
      if (ctl && zone?.yaw == null && fw === 0) { c.updateMatrixWorld(); let l = 0, r = 0; for (const [x, w] of VIEW) for (const y of [-.1, .45]) { hd.set(x, y, .5).unproject(c).sub(c.position).normalize(); const g = G.physics.raycast(c.position, hd, dist, skip); if (g) { const k = w * clamp(1.5 - g.distance / dist * 1.5, 0, 1); x < 0 ? l += k : r += k; } } press += (clamp(l - r, -1, 1) - press) * e(8); if (idle > .6 && Math.abs(press) > .1 && swing <= 0) yaw = wrap(yaw + press * 1.3 * real); }
      roll += ((p.state === 'drift' ? -(p.drift || 0) * .06 : -(p.lean || 0) * .07 * fast) - roll) * e(6); const K = G.save.data.settings.shake ?? 1; c.rotateZ(roll * K); const gal = fast * fast * .006 * K, n = G.time.real; c.rotateX(Math.sin(n * 19) * gal); c.rotateY(Math.sin(n * 9.5) * gal * .7);
      if (trauma > 0) { const s = trauma * trauma * K, m = n * 34; c.rotateX(Math.sin(m * 1.13) * Math.cos(m * .41) * s * .06); c.rotateY(Math.sin(m * .97 + 2) * Math.cos(m * .53) * s * .06); c.rotateZ(Math.sin(m * .83 + 4) * s * .05); trauma = Math.max(0, trauma - real / Math.max(.08, traumaT) * .7); }
      fovKick *= Math.exp(-6 * real); fov += ((zone?.fov ?? 62) + (c.aspect < 1 ? 14 : 0) + fast * 11 + (p.rampage || 0) * 4 * fast - (cup ? 4 : 0) - fov) * e(4); const f = fov + fovKick; if (Math.abs(f - c.fov) > .01) { c.fov = f; c.updateProjectionMatrix(); } c.updateMatrixWorld();
    },
  };
  return cam;
}
