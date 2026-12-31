// Follow camera. Yaw convention matches the player: forward = (sin yaw, 0, cos yaw). Owned by Juno.
import * as THREE from 'three';
import { createCinema } from './cinema.js';
import createTownLens from './townlens.js';
import createRigLens from './riglens.js';
import createCalmLens from './calmlens.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)), V = () => new THREE.Vector3();
const DIST = 9.4, PITCH = .38, EYE = 1.35, SKIN = .32;
const VIEW = [[-.9, .25], [-.55, .35], [-.25, .3], [.25, .3], [.55, .35], [.9, .25]];
export default function create(G) {
  const look = V(), lead = V(), dir = V(), tmp = V(), off = V(), right = V(), up = V(), fp = V(), fl = V(), fl2 = V(), camPos = V(), camLook = V(), org = V(), hs = V(), hd = V(), wn = V();
  let wait = 0, gone = 0, hid = 0, yaw = Math.PI, pitch = PITCH, dist = DIST, room = DIST, idle = 9, baseY = 0, lookY = 0, trauma = 0, traumaT = .3, fovKick = 0, fov = 62, foc = null, fw = 0, pk = 0, zone = null, orbit = 0, recen = 0, lift = 0, swing = 0, side = 1, full0 = DIST, open = 0, press = 0, bias = .45, slip = .45, ground = 0, loan = 0, jam = 0;
  let wood = false;   // in the wood of masts neither mast nor yard stands in the lens's way
  const skip = m => m.userData.camIgnore || m.userData.ghost || wood && (m.userData.oneWay || m.userData.mat === 'wood_dark');
  // How much of the arm is free at this angle, 0..1 (1 = clear view of Tolly).
  function armHit(y, q) {
    q = Math.min(1.3, q); const cq = Math.cos(q), sn = Math.sin(y), cs = Math.cos(y); let f = 1;
    for (let i = -1; i < 2; i++) { const w = i * SKIN * 1.3; hs.set(org.x - cs * w, org.y, org.z + sn * w); hd.set(camLook.x - sn * cq * dist, camLook.y + Math.sin(q) * dist - .35, camLook.z - cs * cq * dist).sub(org); const l = hd.length(), g = G.physics.raycast(hs, hd, l, skip); if (g && (i === 0 || g.distance > 1)) f = Math.min(f, g.distance / l); }
    return f;
  }
  // HIGH TIDE: the next bell belongs into the picture. If none that is awake can be seen, this is the direction of the nearest one, else null (Tess)
  let tideT = 0, tideTo = null, glance = null; const bv = V(), bo = V();
  function tideAim(real) {
    if ((tideT -= real) > 0) return tideTo; tideT = .3; const P = G.player.pos; let best = 1e9; tideTo = null; bo.copy(P).y += 1.6;
    for (const b of G.tide.buoys) { if (!b.target.active) continue; const dx = b.pos.x - P.x, dz = b.pos.z - P.z, d = Math.hypot(dx, dz); if (d < 3 || d > 60) continue; const a = wrap(Math.atan2(dx, dz) - yaw); if (G.physics.raycast(bo, bv.copy(b.pos).sub(bo), d - 1.5, skip)) continue; if (Math.abs(a) < .62) { tideTo = null; return null; } const c = d * (1 + Math.abs(a) * .35); if (c < best) { best = c; tideTo = b; } }
    return tideTo;
  }
  G.events.on('tideship', e => { if (e?.step === 'out' && e.pos) glance = { p: e.pos, t: 1.1 }; });
  // Put somewhere (after a fall, at a post) with a wall behind him: the lens used to climb over his head and round to the free side IN the first pictures, up to 167 degrees in one, at five bell posts after every death. It still goes exactly there, but before the first picture. Without a wall behind him nothing happens here (Cleo)
  function settle() { const ok = () => (G.game.state === 'playing' || G.game.state === 'dead') && !cinema.kind && !G.ride?.on && !G.tide?.on && !foc; if (!ok()) return; for (let i = 0; i < 3; i++) if (armHit(yaw, pitch + i * .14) >= .97) return; for (let i = 0; i < 60 && ok(); i++) cam.frame(0, 1 / 60); idle = 9; }
  const cinema = createCinema(G), townLens = createTownLens(G), rigLens = createRigLens(G), calmLens = createCalmLens(G), quiet = () => G.game.level?.lens === 'calm'; const tiltLook = new THREE.Vector3();
  const cam = {
    get cinematic() { return cinema.kind; },
    get yaw() { return yaw; }, set yaw(v) { if (quiet() && calmLens.held && Math.abs(wrap(v - yaw)) > .5) return; yaw = wrap(v); }, get pitch() { return pitch; }, set pitch(v) { pitch = v; }, baseDist: DIST,
    snap() { const p = G.player; yaw = p.yaw; pitch = PITCH; baseY = lookY = ground = p.pos.y; loan = 0; lead.set(0, 0, 0); look.copy(p.pos); dist = cam.baseDist; room = 99; open = press = 0; bias = slip = .45; wn.set(0, 0, 0); lift = 0; idle = 9; trauma = 0; foc = null; fw = 0; pk = 0; townLens.reset(); rigLens.reset(); calmLens.reset(); cam.frame(0, 1 / 60); settle(); },
    shake(a = .3, t = .3) { trauma = Math.min(1, Math.max(trauma, a)); traumaT = t; },
    kick(f = 5) { fovKick = Math.max(fovKick, f); },
    // cinematic: look at pos from `dist` away, `height` above it, for `time` seconds (0 = until release()). yaw = view direction, default current.
    focus({ pos, dist: d = 12, height = 4, time = 2, yaw: y = yaw, ease = 3 }) { foc = { pos, d, height, left: time || Infinity, y, ease }; },
    release() { foc = null; },
    recenter() { recen = .5; pk = 0; },
    levelStart() { foc = null; tideTo = glance = null; fw = 0; zone = null; },
    frame(dt, real) {
      const p = G.player, st = G.game.state; if (st === 'paused') return; if (G.ride?.on) { G.ride.camera(G.camera, real); return; } const e = r => 1 - Math.exp(-r * real);
      const drawY = p.pos.y + (p.visualOffset || 0);
      if (st === 'title') { orbit += real * .07; yaw = wrap((G.game.level?.spawn?.yaw ?? Math.PI) + Math.sin(orbit) * .5); pitch = .16; }
      const B = G.combat?.boss, boss = B?.base && st === 'playing' && !['sleep', 'dead', 'done', 'gone'].includes(B.state) ? B : null;
      const guide = G.peal?.active ? G.peal.look : null;
      // ---- turning
      const I = G.input, man = Math.abs(I.look.x) + Math.abs(I.look.y) > 1e-4, ctl = st === 'playing' || st === 'dead' || st === 'clear';
      if (man && ctl) { yaw = wrap(yaw - I.look.x); pk += I.look.y; idle = 0; } else idle += real;
      const sp = Math.hypot(p.vel.x, p.vel.z), swim = p.state === 'swim';
      if (man) recen = 0; if (recen > 0) { recen -= real; yaw = wrap(yaw + wrap(p.yaw - yaw) * e(11)); }
      zone = null; for (const z of G.game.level?.cameraZones || []) if (z.min && p.pos.x > z.min.x && p.pos.x < z.max.x && p.pos.y > z.min.y && p.pos.y < z.max.y && p.pos.z > z.min.z && p.pos.z < z.max.z) { zone = z; break; }
      const still = quiet(); if (still) { zone = calmLens.zone(zone, p, real); if (foc && !calmLens.held) yaw = wrap(foc.y); }   // a quiet place: see calmlens.js
      const yaw0 = yaw;
      const rig = (rigLens.on = wood = G.game.level?.lens === 'rigging') && st !== 'title' ? rigLens.step(G.game.level.plan, p, yaw, real, idle) : null; if (rig) { zone = null; if (rig.turn && ctl) yaw = wrap(yaw + rig.turn); }
      const rail = G.game.level?.plan?.DEN && ctl ? townLens.hole(G.game.level.plan, p, real, idle) : null, held = !!rail?.on;   // a hole one crawls through: the lens runs on a rail (Juno)
      if (held) yaw = wrap(yaw + wrap(rail.yaw - yaw) * e(7));
      else if (zone?.yaw != null) { if (idle > 1 && !(still && calmLens.held)) yaw = wrap(yaw + wrap(zone.yaw - yaw) * e(1.6)); }
      else if (guide) {                                       // The Peal: keep turning towards the next two pieces of the climb
        const gx = guide.x - p.pos.x, gz = guide.z - p.pos.z, gd = Math.hypot(gx, gz); if (idle > .8 && gd > 1.5 && ctl) { const er = wrap(Math.atan2(gx, gz) - yaw); yaw = wrap(yaw + clamp(er * 2.4, -1.9, 1.9) * clamp((gd - 1.5) / 3, 0, 1) * (p.state === 'zip' ? .3 : 1) * real); }
      }
      else if (boss) {                                        // boss fight: keep the big one in the picture, Tolly in front of it
        const bx = boss.base.x - p.pos.x, bz = boss.base.z - p.pos.z, bd = Math.hypot(bx, bz); if (idle > .8 && bd > 6) { const er = wrap(Math.atan2(bx, bz) - yaw); yaw = wrap(yaw + clamp(er * 2.6, -2, 2) * clamp((idle - .8) * 2, 0, 1) * clamp((bd - 6) / 5, 0, 1) * (p.state === 'zip' ? 0 : 1) * real); }
      }
      else if (G.tide?.on && ctl && idle > .7 && glance && Math.abs(I.move.x) + Math.abs(I.move.y) < .1 && (glance.t -= real) > 0) { const er = wrap(Math.atan2(glance.p.x - p.pos.x, glance.p.z - p.pos.z) - yaw) * .5; yaw = wrap(yaw + clamp(er * 3, -1.3, 1.3) * real); }
      else if (G.tide?.on && ctl && idle > .7 && !G.tide.over && tideAim(real)) { const er = wrap(Math.atan2(tideTo.pos.x - p.pos.x, tideTo.pos.z - p.pos.z) - yaw); yaw = wrap(yaw + clamp(er * 2, -1.5, 1.5) * clamp((idle - .7) * 2, 0, 1) * (p.state === 'zip' ? .3 : 1) * real); }
      else if (idle > .9 && sp > 2 && ctl && !rig?.hold && !['zip', 'wall', 'hurt', 'dead', 'cine'].includes(p.state)) {   // ease round behind the run; running at the camera leaves it alone
        const person = !G.input.world;   // a person steers relative to the picture: whatever turns it for him must have an end, or holding forward runs in a circle (Pip)
        const err = wrap(Math.atan2(p.vel.x, p.vel.z) + (person ? 0 : open) - yaw), a = Math.abs(err), w = a < 2.3 ? Math.sin(Math.min(a, Math.PI / 2)) : clamp((2.9 - a) / .6, 0, 1), air = p.grounded ? 1 : p.chain ? .35 : .6;
        const sg = Math.sign(err); if (armHit(yaw + sg * .3, pitch + .32) >= 1) {
          let s1 = Math.min(a, w * .95 * Math.min(1, sp / 9) * air * clamp((idle - .9) * 1.5, 0, 1) * real);
          if (person && Math.abs(I.move.x) < .2 && I.move.y > 0) { s1 = Math.min(s1, slip); slip -= s1; }   // only forward is held and he slips along a wall: the picture follows a little, it does not take over the steering (Tess)
          yaw = wrap(yaw + sg * s1);
        }
      }
      // ---- height: ignore ordinary jumps, follow real climbs and falls
      const under = p.grounded || p.state === 'swim' || p.state === 'wall' || p.state === 'boat';
      if (under && p.state !== 'wall' || p.state === 'boat') ground = drawY; if (under) baseY = drawY; else if (drawY < baseY - .4) baseY = drawY + .4; else if (drawY > baseY + 3) baseY = drawY - 3;
      lookY += (baseY - lookY) * e(!under && p.vel.y < -8 ? 14 : 7);
      const plunge = !p.grounded && !swim && drawY < ground - 6;   // falling out of the world: do not whirl round as well (Tess)
      const high = clamp((drawY - lookY - 1.6) / 4, 0, 1), rising = p.vel.y > 6 && !p.grounded, falling = p.vel.y < -12 && !p.grounded;
      const plan = G.game.level?.plan, town = rig || (plan?.ground && st !== 'title' && !zone ? townLens.step(plan, p, lookY, yaw, real) : null);   // a town wants another lens than a cliff
      const want = (zone?.pitch ?? town?.pitch ?? (guide ? .06 : PITCH)) + (falling ? .18 + clamp((-p.vel.y - 18) / 13, 0, 1) * .34 : 0) - (rising ? .1 + high * .16 : 0);
      if (idle > 2.2) pk *= Math.exp(-1.1 * real * Math.min(1, sp / 6)); pk = clamp(pk, -.95 - PITCH + .3, 1.2 - PITCH);
      if (st !== 'title') pitch += (clamp(want + pk, -.65, 1.25) - pitch) * e(man ? 30 : 3.2);
      // ---- where to look
      tmp.set(p.vel.x, 0, p.vel.z); if (sp > 15) tmp.multiplyScalar(15 / sp); tmp.multiplyScalar(.13);
      const t = p.aimTarget; if (t?.active && st === 'playing') { off.copy(t.pos).sub(p.pos); off.y = 0; tmp.addScaledVector(off, .1); }
      if (boss) { off.copy(boss.base).sub(p.pos); off.y = 0; tmp.multiplyScalar(.5).addScaledVector(off, .16); }
      lead.lerp(tmp, e(2.6)); const fr = rig && p.state !== 'zip' ? rig.rate : p.state === 'zip' ? 16 : 24, lk = rig ? rig.w : 0; look.x += (p.pos.x + (lk ? (rig.pull.x - p.pos.x) * lk : 0) - look.x) * e(fr); look.z += (p.pos.z + (lk ? (rig.pull.z - p.pos.z) * lk : 0) - look.z) * e(fr);
      camLook.set(look.x + lead.x, lookY + EYE + (drawY - lookY) * .32, look.z + lead.z); if (rig) camLook.add(rig.look);
      // ---- arm, shortened by walls
      const base = ((zone?.dist ?? town?.dist ?? cam.baseDist + (guide ? 2 : 0)) + (boss ? 1.5 : 0)) * (st === 'title' ? .8 : 1) * (1 + clamp((sp - 11) / 40, 0, .15) + (swim ? .15 : 0)) * (pitch < 0 ? 1 + pitch * .55 : 1); dist += (base - dist) * e(town && base < dist ? rig?.tight ? 16 : 9 : 3);
      org.set(p.pos.x, drawY + 1.05, p.pos.z);
      // A dune or step behind us: climb over it instead of zooming into Tolly's back.
      let wantLift = 0, turn = 0; if (st !== 'title') {
        const n = armHit(yaw, pitch); if (n < .97) {
          let i = 1; for (; i < 4; i++) if (armHit(yaw, pitch + i * .14) >= .97) break; if (i < 4) wantLift = i * .14;
          if (i > 2) {                                      // a wall, not a bump: swing out to whichever side clears it soonest (climbing round a mesa puts the camera on the open side)
            let best = n + .1; for (const a of [.2, .4, .65, .95, 1.3]) { for (const sg of side >= 0 ? [1, -1] : [-1, 1]) { const f = armHit(yaw + a * sg, pitch + .14); if (f > best + .08) { best = f; turn = a * sg; } } if (best >= .97) break; }
            if (turn && best > .6) wantLift = .14; else if (i === 4) for (wantLift = .56; wantLift < 1.3 - pitch; wantLift += .15) if (armHit(yaw, pitch + wantLift) > .7) break;   // boxed in: look down from above
          }
        }
      }
      jam = turn ? jam + real : room < 2.7 ? jam : Math.max(0, jam - real * 2); const calm = !I.world && sp < 2 && p.grounded && jam < .8;   // he stands and waits, and something passes: let it pass (Tess)
      if (turn && !held && idle > .35 && !(still ? zone?.yaw != null : zone?.yaw) && !(plunge && !I.world) && !calm) { side = Math.sign(turn); swing = Math.min(3, swing + real * 12); const a = side * Math.min(Math.abs(turn), swing * real); yaw = wrap(yaw + a); loan += a; } else swing = Math.max(0, swing - real * 8);
      // A lift that passes in front of the lens pushes it aside; when it is gone the picture comes back to where he had it (Tess)
      if (man) loan = 0; else if (sp > 3) loan *= Math.exp(-1.2 * real); loan = clamp(loan, -1.6, 1.6);
      if (loan && !turn && !I.world && ctl && idle > .7 && sp < 3 && Math.abs(loan) > .02 && room > full0 * .9 && armHit(yaw - loan, pitch) >= 1) { const a = clamp(loan, -1.1 * real, 1.1 * real); yaw = wrap(yaw - a); loan -= a; }
      const leash = !ctl ? Infinity : rig ? rigLens.leash(p, real, room) : still ? calmLens.leash(p, real, room) : Infinity, held1 = () => { const d = wrap(yaw - yaw0); if (Math.abs(d) > leash) { yaw = wrap(yaw0 + clamp(d, -leash, leash)); loan = 0; } }; if (rig || still) held1();
      lift += (wantLift - lift) * e(wantLift > lift ? 9 : 1.6); const vp = Math.min(1.35, pitch + lift + (rig ? rig.climb : 0)), cp = Math.cos(vp), sy = Math.sin(yaw), cy = Math.cos(yaw); dir.set(-sy * cp, Math.sin(vp), -cy * cp); right.set(-cy, 0, sy); up.crossVectors(right, dir).multiplyScalar(-1);
      camPos.copy(camLook).addScaledVector(dir, dist);
      // Everything is measured from Tolly, so whatever blocks the view of Tolly is what pulls the camera in.
      off.copy(camPos).sub(org); const full = full0 = off.length(); off.divideScalar(full);
      // hugging a wall: slide the arm along it, so the wall never squeezes the camera into Tolly
      const w0 = G.physics.raycast(org, off, full, skip); if (w0 && w0.distance < 5 && Math.abs(w0.normal.y) < .7 && !(p.state === 'zip' && p.speed > 40)) wn.lerp(w0.normal, e(14)); else wn.multiplyScalar(Math.exp(-2 * real)); const wl = wn.length();
      if (wl > .02) { hd.copy(wn).divideScalar(wl); off.addScaledVector(hd, Math.max(0, .34 - off.dot(hd)) * Math.min(1, wl * 1.2)).normalize(); }
      let free = full, blocked = false;
      for (let i = 0; i < 5; i++) {
        const a = i === 1 ? SKIN : i === 2 ? -SKIN : 0, b = i === 3 ? SKIN : i === 4 ? -SKIN : 0; tmp.copy(org).addScaledVector(right, a).addScaledVector(up, b);
        const g = G.physics.raycast(tmp, off, full + SKIN, skip); if (g) { const d = Math.max(.7, g.distance - SKIN); if (i === 0) blocked = true; if (i === 0 || d > 1.4) free = Math.min(free, d); }
      }
      // A post, a railing, the edge of a window passes between them, and the lens itself hangs in free air behind it: no leap onto his back in one picture. It glides in, faster and faster, and he is hidden for a moment; only the last piece, through the thing itself, is a step (Juno)
      let thin = false, blink = false; if (blocked && free < room - .6 && st === 'playing') {
        const f = G.physics.raycast(org, off, room, skip); if (!f) thin = true; else { fl2.copy(org).addScaledVector(off, room); const b = G.physics.raycast(fl2, hd.copy(off).negate(), room, skip), behind = b ? room - b.distance : -1; thin = behind >= 0 && behind - f.distance < 1.5 && room > behind + .7; }
        fl2.copy(org).addScaledVector(off, Math.min(room, full)); fl2.y -= SKIN; if (G.physics.capsule(fl2, SKIN * .9, SKIN * 2)) thin = false; else if (!thin) blink = (gone += real) < .05;   // and what is gone again after three pictures has not moved the lens at all
      } else gone = 0;
      hid = blocked && free < room - .2 ? hid + real : Math.max(0, hid - real); if (hid > .25) thin = blink = false;   // a quarter of a second at the most he may be hidden, however many posts there are
      wait = thin ? wait + real : Math.max(0, wait - real * 2);
      if (blink) room = Math.min(room, full); else if (thin) room = Math.max(free, room - (8 + 50 * wait) * real); else
      room = free < room ? (blocked ? free : room + (free - room) * e(16)) : room + (free - room) * e(3.2); if (free >= full - .01 && Math.abs(full - room) < .15) room = full;
      // Squeezed right up against Tolly: turn quickly to the nearest angle with room, whatever the player last did with the stick.
      if (room < 2.7 && ctl && !held && !(still ? zone?.yaw != null : zone?.yaw) && !calm) { let by = 0, bq = 0, bc = 1e9; for (const q of [.3, .75, 1.15]) for (const a of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3]) { const c = Math.abs(a) * (I.world ? 1 : 1.8) + Math.abs(q - vp) * .8; if (c < bc && armHit(yaw + a, q) * full > 4.6) { bc = c; by = a; bq = q; } } if (bc < 1e9) { const a = clamp(by, -7 * real, 7 * real); yaw = wrap(yaw + a); loan += a; lift += clamp(bq - vp, -5 * real, 5 * real); } }
      camPos.copy(org).addScaledVector(off, Math.min(room, full)); const near = G.physics.capsule(tmp.set(camPos.x, camPos.y - SKIN, camPos.z), SKIN * .9, SKIN * 2); if (near && near.push.lengthSq() < 1) camPos.add(near.push);
      if (still) camPos.add(calmLens.aside(camPos, yaw, real));
      if (rig) camPos.add(rigLens.aside(G.game.level.plan, camPos, yaw, real));
      // ---- cinematic blend
      if (foc) { foc.left -= real; if (foc.left <= 0) foc = null; else { fl.copy(foc.pos); fp.set(fl.x - Math.sin(foc.y) * foc.d, fl.y + foc.height, fl.z - Math.cos(foc.y) * foc.d); tmp.copy(fp).sub(fl); const l = tmp.length(), g = G.physics.raycast(fl, tmp, l, m => skip(m) || false); if (g && g.distance > 3) fp.copy(fl).addScaledVector(tmp.normalize(), g.distance - .4); } }
      fw = clamp(fw + (foc ? 1 : -1) * real * 1.1, 0, 1); if (fw > 0) { const k = fw * fw * (3 - 2 * fw); camPos.lerp(fp, k); camLook.lerp(fl, k); }
      const rk = rail ? rail.k * rail.k * (3 - 2 * rail.k) : 0; if (rk) { camPos.lerp(rail.pos, rk); camLook.lerp(rail.look, rk); }
      if (G.tide?.on) G.tide.eye(camPos, camLook); const c = G.camera; c.position.copy(camPos); c.up.set(0, 1, 0); c.lookAt(camLook); const tilt = town ? town.tilt * (1 - rk) * (1 - fw) * clamp(1 + pk * .8, 0, 1) * clamp((room - 1.5) / 4, 0, 1) : 0; if (tilt && G.game.state === 'cutscene') { c.rotateX(tilt); tiltLook.set(0, 0, -camPos.distanceTo(camLook)).applyQuaternion(c.quaternion).add(camPos); c.lookAt(camLook); } /* a scene hands over to the lens as it will really stand, tilted (Gil) */
      if (cinema.apply(c, real, camPos, tilt && G.game.state === 'cutscene' ? tiltLook : camLook)) { fovKick = 0; pk = 0; } else if (tilt) c.rotateX(tilt);
      // ---- shake and speed
      if (trauma > 0) { const s = trauma * trauma * (G.save.data.settings.shake ?? 1), n = G.time.real * 34; c.rotateX(Math.sin(n * 1.13) * Math.cos(n * .41) * s * .055); c.rotateY(Math.sin(n * .97 + 2) * Math.cos(n * .53) * s * .055); c.rotateZ(Math.sin(n * .83 + 4) * s * .045); trauma = Math.max(0, trauma - real / Math.max(.08, traumaT) * .7); }
      fovKick *= Math.exp(-7 * real); const portrait = G.camera.aspect < 1 ? 14 : 0, wantF = (zone?.fov ?? 62) + (rk ? 8 * rk : 0) + (rig ? rig.fov : 0) + portrait + clamp((sp - 10) * .7, 0, 7); fov += (wantF - fov) * e(4); const f = cinema.fov ?? fov + fovKick; if (Math.abs(f - c.fov) > .01) { c.fov = f; c.updateProjectionMatrix(); }
      c.updateMatrixWorld();
      bias = Math.min(.45, bias + Math.min(.12, sp * .0126) * real); slip = Math.min(.45, slip + Math.min(.12, sp * .0126) * real);   // the allowance comes back with the metres he walks: whoever stands at a wall is not turned any further (Tess)
      // A cliff filling one side of the picture pushes the camera to the open side; `open` keeps it there while the path hugs the cliff.
      if (ctl && fw === 0 && !held && zone?.yaw == null && !boss && !guide) {
        let l = 0, r = 0; for (const [x, w] of VIEW) for (const y of [-.15, .45]) { hd.set(x, y, .5).unproject(c).sub(c.position).normalize(); const g = G.physics.raycast(c.position, hd, dist * 1.05, skip); if (g) { const k = w * clamp(1.6 - g.distance / dist * 1.4, 0, 1); if (x < 0) l += k; else r += k; } }
        press += (clamp(l - r, -1, 1) - press) * e(8); const go = Math.abs(press) > .08 ? press : 0; open = go ? clamp(open + go * 2.2 * real, -1.05, 1.05) : open * Math.exp(-.7 * real);
        if (idle > .7 && go && swing <= 0 && !(plunge && !I.world)) { let s3 = go * 1.7 * real * clamp((idle - .7) * 2, 0, 1); if (!G.input.world) { s3 = clamp(s3, -bias, bias); bias -= Math.abs(s3); } yaw = wrap(yaw + s3); }
      } else open *= Math.exp(-2 * real);
      if (still) held1();
      if (rig) { held1(); rigLens.loose(G.game.level.plan, p, c.position); }
    },
  };
  return cam;
}
