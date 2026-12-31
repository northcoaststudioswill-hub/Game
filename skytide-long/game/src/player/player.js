// Tolly's controller: running, jumping, throw / fly / ring, slam, slide, walls, damage. Owned by Juno.
// Collision model: the body capsule floats a step above the feet (so steps and seams never catch) and the feet are placed by ground rays.
import * as THREE from 'three';
import { createGhost } from './ghost.js';
import { createHelp } from './helper.js';
import { createHaptics } from './haptics.js';
import { createMoves } from './moves/index.js';
import { TUNE as T, METRICS, gravity, launchSpeed } from './metrics.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DOWN = V(0, -1, 0);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, wrap = a => a - TAU * Math.round(a / TAU);
const PROBES = [[0, 0]]; for (let i = 0; i < 8; i++) PROBES.push([Math.cos(i * Math.PI / 4) * .32, Math.sin(i * Math.PI / 4) * .32]);
const LIFT = T.step, CAP = T.height - LIFT, MID = .75;
const notSolid = m => m.userData.ghost || m.userData.oneWay;

export default function create(G) {
  const wish = V(), aim = V(), h = V(), a1 = V(), a2 = V(), a3 = V(), ro = V(), moverVel = V(), zipFrom = V(), zipTo = V(), zipDir = V(), wallN = V(), lastWallN = V(), throwDir = V(), contacts = [];
  let mag = 0, coyote = 0, mover = null, held = false, sure = 0, airJumps = 1, airThrows = 1, lockT = 0, hurtT = 0, invuln = 0, zipT = 0, zipDur = 0, zipSpeed = 0, zipGo = 0, wallCo = 0, wallTop = 0, wallUsed = false, hang = 0,
    slamFrom = 0, slamKeep = V(), stepAcc = 0, throwCd = 0, lastRung = null, lastRungT = 0, safeT = 0, cine = false, swim = false, surface = 'sand', skidDir = V(), aimT = 0, landT = 0, flew = 0, holding = false, heldFor = 0;
  let lost = 0, lostT = 0, long = 0, slowed = false; const safe = [], C = { state: 'home', pos: V(), target: null, vel: V() };

  G.haptics = createHaptics(G); createMoves(G);   // G.move: the new move of this place, or null (player/moves/)
  const P = {
    pos: V(), vel: V(), facing: V(0, 0, -1), yaw: Math.PI, grounded: false, groundNormal: V(0, 1, 0), groundMover: null, state: 'idle', stateTime: 0,
    chain: 0, health: 4, maxHealth: 4, clapper: C, aimTarget: null, metrics: METRICS, tune: T, invulnerable: false,
    visualOffset: 0,                                         // metres to add to pos.y when drawing: smooths steps and ledges
    get speed() { return Math.hypot(P.vel.x, P.vel.z); }, get airJumps() { return airJumps; }, get airThrows() { return airThrows; },
    // what a press of THROW would really do now: the marks and the word read this, never aimTarget (guest 4: 'it felt like being lied to'). After a throw into nothing he has none left until he lands or rings; in a drop and in the water neither
    get mark() { return !P.bare && !G.tide?.on && (swim || P.state === 'slam' || (C.state === 'home' || C.state === 'back') && !P.grounded && airThrows <= 0) ? null : P.aimTarget; }, get surface() { return surface; },
    launch(v, { keepH = false, state = 'bounce', refund = true } = {}) {
      if (keepH) { P.vel.x += v.x; P.vel.z += v.z; } else { P.vel.x = v.x; P.vel.z = v.z; }
      P.vel.y = v.y; leaveGround(); sure = 1; if (refund) { airJumps = 1; airThrows = 1; } if (C.state !== 'home') C.state = 'back'; set(state);
    },
    hurt({ damage = 1, from = null, knock = 8, force = false } = {}) {
      if (force) {                                           // a sting: costs a hit but never spoils the launch you just earned
        if (cine || G.game.state !== 'playing' || P.state === 'dead') return false; P.health = Math.max(0, P.health - damage); invuln = Math.max(invuln, .5); G.cam?.shake?.(.35, .2); G.events.emit('player:hurt', { health: P.health, damage, from, sting: true }); if (P.health <= 0) { set('dead'); G.game.die('hurt'); } return true;
      }
      if (invuln > 0 || cine || G.game.state !== 'playing' || P.state === 'dead') return false;
      if (P.state === 'zip' && (zipGo || G.move?.flying)) return false;          // committed to a ring: attack wins
      P.health = Math.max(0, P.health - damage); invuln = 1.3; G.hitstop(.07); G.cam?.shake?.(.5, .3); G.events.emit('player:hurt', { health: P.health, damage, from });
      if (from) a1.set(P.pos.x - from.x, 0, P.pos.z - from.z); else a1.copy(P.facing).negate(); if (a1.lengthSq() < 1e-4) a1.copy(P.facing).negate(); a1.normalize();
      P.vel.set(a1.x * knock, 8.5, a1.z * knock); leaveGround(); sure = 0; hurtT = .28; airJumps = 1; airThrows = 1; C.state = C.state === 'home' ? 'home' : 'back'; endChain(); set('hurt');
      if (P.health <= 0) { set('dead'); G.game.die('hurt'); } return true;
    },
    heal(n = 1) { P.health = Math.min(P.maxHealth, P.health + n); },
    teleport(p, yaw = 0) {
      P.pos.copy(p); P.vel.set(0, 0, 0); P.yaw = yaw; P.facing.set(Math.sin(yaw), 0, Math.cos(yaw)); P.grounded = false; mover = P.groundMover = null; C.state = 'home'; C.target = null; P.aimTarget = null; P.visualOffset = 0;
      airJumps = airThrows = 1; lockT = hurtT = 0; safe.length = 0; for (const n of ['jump', 'throw', 'slam']) if (G.input) G.input[n].buffer = 0; P.chain = 0; held = false; sure = 0; lastRung = null; set('air');
      const g = G.physics.raycast(ro.set(p.x, p.y + .6, p.z), DOWN, 1.4); if (g) { P.pos.y = g.point.y; P.grounded = true; P.groundNormal.copy(g.normal); set('idle'); }
    },
    revive() { P.bare = false; P.health = P.maxHealth; invuln = 1.2; hurtT = 0; set(P.grounded ? 'idle' : 'air'); },
    setCine(b) { cine = b; if (b) { P.vel.set(0, 0, 0); C.state = 'home'; set('cine'); } else set('air'); },
    setSwim(b) { if (swim === b) return; swim = b; airJumps = airThrows = 1; if (b) { leaveGround(); if (C.state !== 'home') C.state = 'back'; set('swim'); } else { sure = 1; set('air'); } },
    // called by physics after movers moved, before anything else happens this slice
    carry() {
      if (!mover || !P.grounded || !mover.moved || mover.enabled === false) return;
      P.pos.applyMatrix4(mover.delta); const e = mover.delta.elements, dy = Math.atan2(e[8], e[10]); if (Math.abs(dy) > 1e-6) turnTo(P.yaw + dy);
    },
    levelStart(l) { G.moves.start(l); cine = swim = false; assist(); P.health = P.maxHealth; invuln = 0; P.ghost.levelStart(l); P.help.levelStart(); }, levelEnd() { G.moves.end(); P.ghost.levelEnd(); P.help.levelEnd(); }, ghost: createGhost(G), help: createHelp(G, () => fell()),
    step, frame(dt, real) { assist(); G.move?.frame?.(dt, real); P.ghost.frame(); P.help.frame(dt, real); P.visualOffset *= Math.exp(-16 * real); if (Math.abs(P.visualOffset) < .002) P.visualOffset = 0; },
  };
  const set = s => { if (P.state !== s) { P.prevState = P.state; P.state = s; P.stateTime = 0; } };
  const turnTo = y => { P.yaw = wrap(y); P.facing.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); };
  const faceDir = (x, z) => { if (x * x + z * z > 1e-6) turnTo(Math.atan2(x, z)); };
  const leaveGround = () => { P.grounded = false; P.groundMover = mover = null; coyote = 0; };
  let chainLast = null; function endChain() { chainLast = null; if (P.chain > 0) { const count = P.chain; P.chain = 0; G.events.emit('chain:end', { count }); } }
  // Settings the player can change at any time (Echo draws the switches). Full health grows with the extra hits.
  function assist() {
    const s = G.save.data.settings, m = 4 + (s.assistHits || 0); if (P.maxHealth !== m) { const up = m - P.maxHealth; P.maxHealth = m; P.health = clamp(P.health + (P.health > 0 ? Math.max(0, up) : 0), 0, m); }
    long = s.assistAim ? 1 : 0; const st = G.game?.state; if (st === 'playing' || st === 'dead') { slowed = true; G.time.scale = s.assistSpeed || 1; } else if (slowed) { slowed = false; G.time.scale = 1; }
  }
  const playing = () => G.game.state === 'playing' && !cine;

  function readStick() {
    if (!playing()) { mag = 0; wish.set(0, 0, 0); return; }
    const m = G.input.move, y = G.cam?.yaw ?? Math.PI, s = Math.sin(y), c = Math.cos(y);
    wish.set(s * m.y - c * m.x, 0, c * m.y + s * m.x); mag = Math.min(1, wish.length()); if (mag > .01) wish.normalize(); else { mag = 0; wish.set(0, 0, 0); }
  }

  // ---- aiming ----------------------------------------------------------------------------------------------------------
  function findAim() {
    if (P.bare && G.move?.aim) return G.move.aim();          // his bell stands somewhere: that is all he can fly to
    const cx = P.pos.x, cy = P.pos.y + MID, cz = P.pos.z, dx = mag ? wish.x : P.facing.x, dz = mag ? wish.z : P.facing.z, cone = (mag ? T.zipCone : T.zipCone * 1.5) * (1 + long * .5), range = T.zipRange + long * 4;
    let best = null, bs = Infinity;
    for (const t of G.targets.list) {
      if (!t.active || t.noAim) continue; const x = t.pos.x - cx, y = t.pos.y - cy, z = t.pos.z - cz, d = Math.hypot(x, y, z), r = t.radius;
      if (d > range + r || d < .3) continue; const f = Math.hypot(x, z);
      let a = f < .01 ? 0 : Math.acos(clamp((x * dx + z * dz) / f, -1, 1)); a = Math.max(0, a - Math.atan2(r, f)); if (f < 1.6 + r) a *= clamp((f - .3) / 1.6, 0, 1) * .5;   // nearly above or below: heading hardly matters
      if (a > cone) continue; const el = Math.abs(Math.atan2(y, f));
      const s = a * 9 + Math.max(0, d - r) * .45 + el * 1.2 - (t === P.aimTarget ? 1 : 0) + (t === lastRung && lastRungT > 0 ? 5 : 0);
      if (s < bs && clear(t, d)) { bs = s; best = t; }
    }
    return best;
  }
  function clear(t, d) {
    a1.set(P.pos.x, P.pos.y + MID + .1, P.pos.z); a2.copy(t.pos).sub(a1); const l = a2.length(), hit = G.physics.raycast(a1, a2, l, notSolid);
    return !hit || hit.distance > l - t.radius - .5 || (t.mesh && hit.mesh === t.mesh);
  }

  // ---- the verb: throw, fly, ring --------------------------------------------------------------------------------------
  function doThrow() {
    const t = P.aimTarget = findAim(); C.state = 'fly'; C.target = t; holding = true; heldFor = 0; C.pos.set(P.pos.x, P.pos.y + MID, P.pos.z); flew = 0;
    if (!P.grounded) airThrows = 0; throwDir.copy(mag ? wish : P.facing); if (t) throwDir.set(t.pos.x - P.pos.x, 0, t.pos.z - P.pos.z).normalize(); if (throwDir.lengthSq() < .5) throwDir.copy(P.facing); faceDir(throwDir.x, throwDir.z);
    if (P.state !== 'longjump' && P.state !== 'slide') set('throw'); G.events.emit('player:throw', { target: t, dir: throwDir.clone() });
  }
  function clapperStep(dt) {
    if (C.state === 'home') { C.pos.set(P.pos.x - P.facing.x * .5, P.pos.y + .6, P.pos.z - P.facing.z * .5); return; }
    if (C.target && !C.target.active) { C.target = null; if (C.state !== 'fly') C.state = 'back'; }
    if (C.state === 'fly') {
      const step = T.clapperV * dt; if (!G.input.throw.down) holding = false;
      if (C.target) { a1.copy(C.target.pos).sub(C.pos); const d = a1.length(); if (d <= step + C.target.radius) latch(C.target); else C.pos.addScaledVector(a1, step / d); }
      else {
        const hit = G.physics.raycast(C.pos, throwDir, step + .4, notSolid); let near = null;
        for (const t of G.targets.list) if (t.active && t.pos.distanceTo(C.pos) < t.radius + .7 && (t !== lastRung || lastRungT <= 0)) near = t;
        if (near) latch(near);
        else if (hit || flew >= T.missRange) { C.state = 'hang'; hang = T.hang; }
        else { C.pos.addScaledVector(throwDir, step); flew += step; }
      }
    } else if (C.state === 'hang') { if (holding && !G.input.throw.down) holding = false; if (holding && (heldFor += dt) > .06 && P.state !== 'hurt') return zipToHang(); if ((hang -= dt) <= 0 || C.pos.distanceTo(P.pos) > 16) C.state = 'back'; }
    else if (C.state === 'latched') { if (C.target) C.pos.copy(C.target.pos); }
    else if (C.state === 'back') { a1.set(P.pos.x, P.pos.y + .6, P.pos.z).sub(C.pos); const d = a1.length(), s = 75 * dt; if (d <= s + .5) { C.state = 'home'; C.target = null; } else C.pos.addScaledVector(a1, s / d); }
  }
  function latch(t) { C.state = 'latched'; C.target = t; C.pos.copy(t.pos); t.onLatch?.(); G.events.emit('player:latch', { target: t }); if (G.move?.latch?.(t, K)) return; startZip(t); }
  function zipToHang() { startZip(null); }
  function startZip(t) {
    zipGo = t ? 1 : 0; C.state = 'latched'; zipFrom.copy(P.pos); zipEnd(t); const d = zipTo.distanceTo(zipFrom);
    zipDur = t ? clamp(d / T.zipV, .05, .125) : clamp(d / T.zipVMiss, .05, .17); zipT = 0; zipDir.copy(zipTo).sub(zipFrom); if (zipDir.lengthSq() < 1e-4) zipDir.copy(P.facing); zipDir.normalize();
    h.set(P.vel.x, 0, P.vel.z); zipSpeed = Math.max(0, h.dot(zipDir)); faceDir(zipDir.x, zipDir.z); leaveGround(); set('zip'); G.events.emit('player:zip', { target: t, from: zipFrom.clone(), to: zipTo.clone() });
  }
  function zipEnd(t) {                                       // where the feet end up: just short of the target, on our side of it
    if (!t) { zipTo.set(C.pos.x - throwDir.x * .5, C.pos.y - MID, C.pos.z - throwDir.z * .5); return; }
    a1.set(P.pos.x, P.pos.y + MID, P.pos.z).sub(t.pos); if (a1.lengthSq() < 1e-4) a1.copy(UP); a1.normalize(); zipTo.copy(t.pos).addScaledVector(a1, t.radius + .3); zipTo.y -= MID;
  }
  function zipStep(dt) {
    const t = zipGo ? C.target : null; if (zipGo && !t) { C.state = 'back'; P.vel.copy(zipDir).multiplyScalar(T.popH); sure = 1; set('air'); return; }
    if (!zipGo && G.input.take('jump')) {                    // jump out of a miss-zip, keeping its speed
      if (airJumps > 0) { airJumps = 0; C.state = 'back'; const s = Math.max(T.popH + 1.5, zipSpeed); P.vel.set(zipDir.x * s, T.airJumpV, zipDir.z * s); held = true; sure = 0; set('flutter'); G.events.emit('player:jump', { air: true, long: false }); return; }
    }
    if (t) zipEnd(t); const left = Math.max(dt, zipDur - zipT); zipT += dt;
    a2.copy(zipTo).sub(P.pos); const k = Math.min(1, dt / left); P.vel.copy(a2).multiplyScalar(k / dt); sweep(dt, true);
    if (zipT >= zipDur - 1e-6) t ? ring(t, 'zip') : pop();
  }
  function pop() {
    C.state = 'back'; airThrows = 0; const s = clamp(Math.max(T.popH, zipSpeed), 0, 16), x = mag ? wish.x : throwDir.x, z = mag ? wish.z : throwDir.z; P.vel.set(x * s, T.popV, z * s); held = false; sure = .16; set('ring');
    const info = { pos: C.pos.clone(), radius: 2.5, power: .4, chain: P.chain, kind: 'air', target: null, dir: throwDir.clone() }; G.events.emit('ring', info);
  }
  function ring(t, kind) {
    const speedIn = Math.max(P.speed > 30 ? 0 : P.speed, zipSpeed); if (!(t === chainLast && t.kind === 'gong' && P.chain > 0 && !G.tide?.on)) P.chain++; chainLast = t;   /* the same gong again, nothing in between, rings and lifts as ever but does not count (Juno) */ const st = G.game.stats; if (st) st.bestChain = Math.max(st.bestChain, P.chain);
    const info = { pos: t.pos.clone(), radius: 5, power: 1, chain: P.chain, kind, target: t, dir: (kind === 'slam' ? DOWN : zipDir).clone() };
    G.events.emit('ring', info); let res = null; try { res = t.onRing?.(info); } catch (e) { console.error('onRing', e); }
    const perfect = !!res?.perfect, b = res?.bounce ?? t.bounce ?? 1; if (P.state === 'dead' || cine || swim) return;
    const s = mag ? clamp(Math.max(T.ringH, speedIn) * (perfect ? 1.1 : 1), 0, 17) * mag : 0, vy = Math.max(6, perfect ? T.perfectV * Math.sqrt(b / 1.6) : T.ringV * Math.sqrt(b));
    P.vel.set(wish.x * s, vy, wish.z * s); if (res?.launch) { P.vel.copy(res.launch); lockT = res.lock ?? .12; } if (mag) faceDir(wish.x, wish.z); else if (res?.launch) faceDir(P.vel.x, P.vel.z); leaveGround(); sure = 1; airJumps = 1; airThrows = 1; throwCd = .07; C.state = 'back'; lastRung = t; lastRungT = .7; wallUsed = false; G.input.jump.buffer = 0; invuln = Math.max(invuln, .25); set('ring'); P.perfect = perfect;
    G.hitstop(perfect ? .1 : .045); G.cam?.shake?.(perfect ? .45 : .2, .22); G.cam?.kick?.(perfect ? 9 : 4);
  }

  // ---- collision -------------------------------------------------------------------------------------------------------
  function bodyPush() {
    contacts.length = 0; a3.set(P.pos.x, P.pos.y + LIFT, P.pos.z); const c = G.move?.small ? G.physics.capsule(a3, .32, .65, contacts) : G.physics.capsule(a3, T.radius, CAP, contacts); return c;   /* without his bell he is small: 1 m high */
  }
  // Move by vel*dt in short steps so nothing is ever skipped, sliding along what we touch.
  function sweep(dt, zipping = false) {
    let dist = P.vel.length() * dt; const n = Math.max(1, Math.ceil(dist / .2)), s = dt / n; P.touchWall = false;
    for (let i = 0; i < n; i++) {
      const y0 = P.pos.y; P.pos.addScaledVector(P.vel, s);
      if (!P.grounded && P.vel.y <= 0 && !zipping) land(y0);
      if (zipping) { const g = G.physics.raycast(ro.set(P.pos.x, Math.max(y0, P.pos.y) + .7, P.pos.z), DOWN, .7 + Math.max(0, y0 - P.pos.y), notSolid); if (g && g.normal.y > .3 && P.pos.y < g.point.y) P.pos.y = g.point.y; }
      const vyWas = P.vel.y;
      for (let k = 0; k < 3; k++) {
        const c = bodyPush(); if (!c) break;
        if (vyWas > 3 && c.normal.y < -.55 && !zipping && nudge(s)) break;    // clipped a corner with the head: slip round it
        P.pos.add(c.push);
        for (const { normal: nn, mesh, mover: m } of contacts) {
          if (mesh?.userData.hazard) P.hurt({ damage: mesh.userData.hazard === true ? 1 : mesh.userData.hazard, from: a2.copy(P.pos).add(nn) .addScaledVector(nn, -2) });
          if (P.grounded && nn.y > 0) { nn.y = 0; if (nn.lengthSq() < .01) continue; nn.normalize(); }
          if (Math.abs(nn.y) < .35) { P.touchWall = true; wallN.set(nn.x, 0, nn.z).normalize(); P.wallMover = m; }
          const into = P.vel.dot(nn); if (into < 0) P.vel.addScaledVector(nn, -into);
        }
        if (P.grounded) P.vel.y = Math.min(0, P.vel.y);
      }
    }
  }
  function nudge() {
    const x = P.pos.x, z = P.pos.z;
    for (const r of [.2, .4]) for (let i = 0; i < 8; i++) { P.pos.x = x + Math.cos(i * Math.PI / 4) * r; P.pos.z = z + Math.sin(i * Math.PI / 4) * r; if (!bodyPush()) return true; }
    P.pos.x = x; P.pos.z = z; return false;
  }
  // Best walkable ground under the feet between `up` above and `drop` below. Centre wins; the outer ring only forgives edges.
  function feet(up, drop, prevY) {
    let best = null; const top = P.pos.y + up, thin = G.move?.small ? .5 : 1;   /* small he is narrower: his feet must not feel for ground inside a wall */
    for (let i = 0; i < PROBES.length; i++) {
      if (i === 1 && best) break; const x = PROBES[i][0] * thin, z = PROBES[i][1] * thin;
      const g = G.physics.raycast(ro.set(P.pos.x + x, top, P.pos.z + z), DOWN, up + drop, m => m.userData.ghost || (m.userData.oneWay && P.vel.y > .5)); if (!g || g.normal.y < T.slopeMin) continue;
      if (g.mesh.userData.oneWay && g.point.y > prevY + .12) continue; if (!best || g.point.y > best.point.y) best = g;
    }
    return best;
  }
  function land(y0) {
    const fell = Math.max(0, y0 - P.pos.y), g = feet(LIFT + fell, .02, y0); if (!g || g.point.y < P.pos.y - .02) return false;
    if (g.mesh.userData.hazard) { P.hurt({ damage: g.mesh.userData.hazard === true ? 1 : g.mesh.userData.hazard }); if (P.vel.y > 0) return false; }
    const speed = -P.vel.y, dy = g.point.y - P.pos.y; P.pos.y = g.point.y; if (dy - fell > .03) P.visualOffset -= dy - fell; surface = g.mesh.userData.surface || 'sand';
    if (g.mesh.userData.bounce) { const b = g.mesh.userData.bounce; P.vel.y = launchSpeed(b === true ? 6 : b); sure = 1; airJumps = airThrows = 1; set('bounce'); G.events.emit('player:bounce', { pos: P.pos.clone() }); return false; }
    if (P.state === 'slam') { slamLand(g); return false; }
    P.grounded = true; mover = P.groundMover = g.mover; P.groundNormal.copy(g.normal); P.vel.y = 0; airJumps = airThrows = 1; wallUsed = false; coyote = T.coyote; landT = .1; held = false; sure = 0; throwCd = Math.min(throwCd, .1);
    if (mover) { G.physics.pointVelocity(mover, P.pos, moverVel); P.vel.x -= moverVel.x; P.vel.z -= moverVel.z; }
    endChain(); if (P.state !== 'zip' && P.state !== 'dead' && P.state !== 'hurt') set(P.speed > 1 ? 'run' : 'idle'); G.events.emit('player:land', { speed, surface, pos: P.pos }); return true;
  }
  function stick() {                                         // keep the feet on the ground while walking
    const g = feet(LIFT + .05, T.snap + .02, P.pos.y);
    if (!g) { const m = mover; P.grounded = false; coyote = T.coyote; if (m) addMover(m); mover = P.groundMover = null; return false; }
    const dy = g.point.y - P.pos.y, slope = P.speed * .02 + .03; if (Math.abs(dy) > slope + .02) P.visualOffset -= dy; P.visualOffset = clamp(P.visualOffset, -.4, .4);
    P.pos.y = g.point.y; P.groundNormal.lerp(g.normal, .35).normalize(); surface = g.mesh.userData.surface || 'sand';
    if (g.mover !== mover) { if (mover) addMover(mover, true); mover = P.groundMover = g.mover; if (mover) { G.physics.pointVelocity(mover, P.pos, moverVel); P.vel.x -= moverVel.x; P.vel.z -= moverVel.z; } }
    if (g.mesh.userData.hazard) P.hurt({ damage: g.mesh.userData.hazard === true ? 1 : g.mesh.userData.hazard });
    if (g.mesh.userData.bounce) { P.vel.y = launchSpeed(g.mesh.userData.bounce === true ? 6 : g.mesh.userData.bounce); leaveGround(); sure = 1; airJumps = airThrows = 1; set('bounce'); G.events.emit('player:bounce', { pos: P.pos.clone() }); }
    return true;
  }
  function addMover(m, flat = false) { G.physics.pointVelocity(m, P.pos, moverVel); P.vel.x += moverVel.x; P.vel.z += moverVel.z; if (!flat) P.vel.y += clamp(moverVel.y, 0, 14); }

  // ---- movement --------------------------------------------------------------------------------------------------------
  function toward(tx, tz, rate, dt) { const x = tx - P.vel.x, z = tz - P.vel.z, l = Math.hypot(x, z), s = rate * dt; if (l <= s) { P.vel.x = tx; P.vel.z = tz; } else { P.vel.x += x / l * s; P.vel.z += z / l * s; } }
  function steer(dt, ground) {
    const sp = P.speed, dot = mag && sp > .1 ? (P.vel.x * wish.x + P.vel.z * wish.z) / sp : 1;
    if (!mag) { const k = (ground ? T.brake : T.airBrake) * dt, s = Math.max(0, sp - k) / (sp || 1); P.vel.x *= s; P.vel.z *= s; return; }
    if (sp > T.run + .2 && dot > -.2) {                       // faster than a run: keep it, bend it, bleed it slowly
      const a = Math.atan2(P.vel.x, P.vel.z), diff = wrap(Math.atan2(wish.x, wish.z) - a), n = a + clamp(diff, -(ground ? 11 : 5) * dt, (ground ? 11 : 5) * dt), s = Math.max(T.run * .999, sp - (ground ? T.overDragGround : T.overDragAir + Math.abs(diff) * 6) * dt); P.vel.x = Math.sin(n) * s; P.vel.z = Math.cos(n) * s; return;
    }
    toward(wish.x * mag * T.run, wish.z * mag * T.run, ground ? (dot < .7 ? T.turnAccel : T.accel) : T.airAccel, dt);
  }
  function jump(kind) {
    const m = mover; if (kind === 'ground') {
      if (P.state === 'slide' && P.speed > 5) { const s = clamp(Math.max(T.longH, P.speed), 0, T.maxH); a1.copy(mag ? wish : P.facing); P.vel.set(a1.x * s, T.longV, a1.z * s); faceDir(a1.x, a1.z); kind = 'long'; }
      else { P.vel.y = T.jumpV; if (P.state === 'skid' && mag) { P.vel.x = wish.x * T.run * .8; P.vel.z = wish.z * T.run * .8; } }
      leaveGround(); if (m) addMover(m);
    } else { airJumps = 0; P.vel.y = Math.max(P.vel.y, T.airJumpV); if (mag) { const s = Math.max(P.speed * .92, T.run * mag); h.set(P.vel.x, 0, P.vel.z); if (h.dot(wish) < 0 || h.length() < T.run) { P.vel.x = wish.x * T.run * mag; P.vel.z = wish.z * T.run * mag; } else { a1.copy(h).normalize().lerp(wish, .6).normalize(); P.vel.x = a1.x * s; P.vel.z = a1.z * s; } faceDir(wish.x, wish.z); } }
    held = true; sure = 0; coyote = 0; set(kind === 'air' ? 'flutter' : kind === 'long' ? 'longjump' : 'jump'); G.events.emit('player:jump', { air: kind === 'air', long: kind === 'long', pos: P.pos.clone() });
  }
  function wallJump() { chainLast = null;
    const same = wallUsed && lastWallN.dot(wallN) > .7, dim = same && P.pos.y > wallTop - 1.5 ? .55 : 1; if (!same || P.pos.y < wallTop) wallTop = P.pos.y; lastWallN.copy(wallN); wallUsed = true;
    P.vel.set(wallN.x * T.wallJumpH, T.wallJumpV * dim, wallN.z * T.wallJumpH); faceDir(wallN.x, wallN.z); lockT = .17; wallCo = 0; held = true; sure = 0; set('jump'); G.events.emit('player:jump', { air: false, long: false, wall: true, pos: P.pos.clone() });
  }
  function mantle() {                                        // toes just short of a ledge: hop onto it instead of sliding off
    const x = -wallN.x, z = -wallN.z; if (!mag || wish.x * x + wish.z * z < .35 || P.vel.y > 3 || P.vel.y < -14) return false;
    const g = G.physics.raycast(ro.set(P.pos.x + x * .75, P.pos.y + T.mantle + .5, P.pos.z + z * .75), DOWN, T.mantle + .5); if (!g || g.normal.y < .75 || g.mesh.userData.hazard) return false; const up = g.point.y - P.pos.y; if (up < .1 || up > T.mantle) return false; if (G.move?.small && G.physics.raycast(ro.set(g.point.x, g.point.y + .05, g.point.z), UP, 6)) return false;   // a hole's lintel from below is no ledge
    a3.set(P.pos.x + x * .75, g.point.y + .1, P.pos.z + z * .75); if (G.physics.capsule(a3, .35, 1.2)) return false;
    P.vel.y = launchSpeed(up + .28); P.vel.x = x * 4.5; P.vel.z = z * 4.5; sure = 1; held = true; lockT = .06; set('air'); return true;
  }
  function slamStart() {
    set('slam'); slamFrom = P.pos.y; slamKeep.set(P.vel.x, 0, P.vel.z); P.vel.y = 3; if (C.state !== 'home') C.state = 'back'; G.events.emit('player:slam', {});
  }
  function slamLand(g) {
    const drop = Math.max(0, slamFrom - P.pos.y), pow = clamp(drop / 8, 0, 1), hold = G.input.jump.down && playing();
    endChain(); airJumps = airThrows = 1; wallUsed = false; G.events.emit('player:land', { speed: T.slamV, surface, pos: P.pos, slam: true });
    P.vel.set(slamKeep.x, clamp(T.slamBounce + drop * .55, T.slamBounce, T.slamBounceMax) + (hold ? T.slamHold : 0), slamKeep.z); if (mag) { P.vel.x = wish.x * Math.max(P.speed, T.run * .8); P.vel.z = wish.z * Math.max(P.speed, T.run * .8); } sure = 1; G.input.jump.buffer = 0; set('bounce');
    G.events.emit('ring', { pos: P.pos.clone(), radius: 4 + pow * 3, power: .6 + pow * .8, chain: 0, kind: 'slam', target: null, dir: DOWN.clone(), mover: g.mover, mesh: g.mesh }); G.hitstop(.04); G.cam?.shake?.(.3 + pow * .4, .3);
  }
  function rememberSafe(dt) {
    if ((safeT -= dt) > 0 || !P.grounded || mover || P.state === 'hurt') return; safeT = .35;
    for (let i = 0; i < 4; i++) { const g = G.physics.raycast(ro.set(P.pos.x + Math.cos(i * TAU / 4) * 1.1, P.pos.y + 1, P.pos.z + Math.sin(i * TAU / 4) * 1.1), DOWN, 1.8); if (!g || g.mover || g.mesh.userData.hazard || g.normal.y < .7) return; }
    { const p = P.pos.clone(); p.look = G.cam?.yaw ?? P.yaw; safe.push(p); } if (safe.length > 4) safe.shift();
  }
  function fell() {
    if (G.game.state !== 'playing') { P.vel.set(0, 0, 0); return; } if (!G.save.data.settings.assistNoFall) { P.health--; G.events.emit('player:hurt', { health: P.health, fall: true }); } endChain();
    if (P.health <= 0) { set('dead'); G.game.die('fall'); return; }
    const hp = P.health, s0 = safe[safe.length - 2] || safe[0], to = (s0 || G.game.checkpoint.pos).clone(), yaw = s0 ? s0.look : G.game.checkpoint.yaw;   // back with the picture he had there; it used to be the way he faced while falling, off a wall that was backwards (Tess)
    P.teleport(to, yaw); P.health = hp; invuln = 1.5; G.cam?.snap?.(); G.events.emit('player:respawn', { soft: true });
  }

  function step(dt) {
    P.ghost.step(); P.stateTime += dt; invuln = Math.max(0, invuln - dt); P.invulnerable = invuln > 0; lastRungT -= dt; throwCd -= dt; landT -= dt; if (!G.game.level) return; if (P.help.step(dt)) return;   /* the bubble that brings him back up (Hana) */
    if (P.pos.y < G.game.level.killY) { if (!cine && G.game.state !== 'dead') fell(); return; }
    // Nothing under him any more and nothing to fly to: do not let him slide down the rock for four seconds first (Tess)
    if (!P.grounded && !cine && !swim && playing() && P.vel.y < -3 && safe.length && !G.peal?.active && !G.tide?.on) { if ((lostT -= dt) <= 0) { lostT = .15; const top = Math.min(...safe.slice(-2).map(s => s.y)); if (P.pos.y < top - 14 && !G.combat?.flood?.on && !P.aimTarget && C.state === 'home' && !G.targets.near(P.pos, 13).length && !G.physics.groundAt(P.pos.x, P.pos.y + 1, P.pos.z, P.pos.y - G.game.level.killY + .5)) { if (++lost > 3) { lost = 0; fell(); return; } } else lost = 0; } } else lost = 0;
    if (cine) { P.aimTarget = null; clapperStep(dt); return; }
    const I = G.input, on = playing(); readStick();
    if (P.state === 'dead') { mag = 0; P.vel.x *= Math.exp(-3 * dt); P.vel.z *= Math.exp(-3 * dt); if (!P.grounded) { P.vel.y = Math.max(-T.maxFall, P.vel.y - 30 * dt); sweep(dt); } return; }
    if (swim) return swimStep(dt, on);
    if (G.move?.step?.(dt, on && hurtT <= 0, K)) return;               // the new move of this place takes this slice (player/moves/)
    if (G.tide?.on && G.tide.boat(dt, on && hurtT <= 0, K)) return;   // HIGH TIDE: on the water he sits in his bell (tide/tide.js)
    if (hurtT > 0) { hurtT -= dt; mag = 0; }
    if (lockT > 0) lockT -= dt;
    if (on && hurtT <= 0) { if ((aimT -= dt) <= 0) { aimT = 1 / 45; P.aimTarget = C.state === 'home' || C.state === 'back' ? findAim() : C.target; } if (P.aimTarget && (!P.aimTarget.active || (P.aimTarget === lastRung && lastRungT > 0 && C.state !== 'latched' && C.state !== 'fly'))) P.aimTarget = null; } else P.aimTarget = null;
    if (on && hurtT <= 0) {
      if (I.throw.buffer > 0 && !P.bare) {   // bare: somebody has taken his bell (Esme's Hermit)
        if (C.state === 'hang') { I.throw.buffer = 0; zipToHang(); }
        else if ((C.state === 'home' || C.state === 'back') && P.state !== 'zip' && P.state !== 'slam' && throwCd <= 0 && (P.grounded || airThrows > 0)) { I.throw.buffer = 0; doThrow(); }
      }
    }
    clapperStep(dt); if (P.state === 'zip') { zipStep(dt); return; }

    // leaving the ground
    if (!P.grounded) coyote -= dt; if (P.state === 'throw' && P.stateTime > .18) set(P.grounded ? (P.speed > 1 ? 'run' : 'idle') : 'air');
    const canGround = P.grounded || (coyote > 0 && P.vel.y <= 0);
    if (on && hurtT <= 0 && I.jump.buffer > 0) {
      if (canGround) { I.jump.buffer = 0; jump('ground'); }
      else if (wallCo > 0 && P.state !== 'slam') { I.jump.buffer = 0; wallJump(); }
      else if (airJumps > 0 && P.state !== 'slam' && P.vel.y < T.airJumpV * .8 && !nearGround()) { I.jump.buffer = 0; jump('air'); }
    }
    if (held && !I.jump.down) held = false; if (!on) held = false;
    if (on && hurtT <= 0 && I.slam.buffer > 0 && !P.bare) {
      if (!P.grounded && coyote <= 0 && P.state !== 'slam' && !(P.state === 'bounce' && P.stateTime < .12)) { I.slam.buffer = 0; slamStart(); }
      else if (P.grounded && P.state !== 'slide') { I.slam.buffer = 0; set('slide'); if (mag || P.speed > 3) { const s = Math.max(P.speed, T.slideH); a1.copy(mag ? wish : P.facing); P.vel.x = a1.x * s; P.vel.z = a1.z * s; faceDir(a1.x, a1.z); } G.events.emit('player:slide', {}); }
    }

    if (P.grounded) {
      if (P.state === 'slide') {
        const n = P.groundNormal; P.vel.x += n.x * 30 * dt; P.vel.z += n.z * 30 * dt; const sp = P.speed, down = (P.vel.x * n.x + P.vel.z * n.z) > .8, s = Math.min(T.maxH, Math.max(0, sp - (down ? 1 : T.slideDrag) * dt)); if (sp > .01) { P.vel.x *= s / sp; P.vel.z *= s / sp; }
        if (mag && sp > 1) { const a = Math.atan2(P.vel.x, P.vel.z), n2 = a + clamp(wrap(Math.atan2(wish.x, wish.z) - a), -3 * dt, 3 * dt); P.vel.x = Math.sin(n2) * s; P.vel.z = Math.cos(n2) * s; }
        if (sp > 1) faceDir(P.vel.x, P.vel.z); if (!I.slam.down || !on || (sp < 3.5 && mag)) set(mag ? 'run' : 'idle');
      } else {
        const sp = P.speed;
        if (P.state === 'skid') { toward(0, 0, 130, dt); if (P.stateTime > .085 || !mag) { if (mag) { P.vel.x = wish.x * T.run * .75; P.vel.z = wish.z * T.run * .75; faceDir(wish.x, wish.z); } set('run'); } }
        else if (mag && sp > T.run * .7 && (P.vel.x * wish.x + P.vel.z * wish.z) / sp < -.55 && P.state !== 'throw') { set('skid'); skidDir.set(P.vel.x, 0, P.vel.z).normalize(); G.events.emit('player:skid', { pos: P.pos }); }
        else { steer(dt, true); if (mag) turnSmooth(wish.x, wish.z, dt, 22); if (P.state !== 'throw' && P.state !== 'hurt') set(mag || P.speed > 1.2 ? 'run' : 'idle'); if (P.state === 'hurt' && hurtT <= 0) set('idle'); }
      }
      if (P.speed > 2 && P.state !== 'slide') { stepAcc += P.speed * dt; if (stepAcc > 2.1) { stepAcc = 0; G.events.emit('player:step', { surface, pos: P.pos }); } }
      P.vel.y = 0; sweep(dt); if (P.grounded) stick(); rememberSafe(dt); wallCo = 0;
    } else {
      if (P.state === 'slam') {
        if (P.stateTime < T.slamWind) { P.vel.x = slamKeep.x * .5; P.vel.z = slamKeep.z * .5; P.vel.y = 1.5; }
        else { if (mag) { slamKeep.lerp(a1.copy(wish).multiplyScalar(Math.max(T.run * .7, slamKeep.length())), 1 - Math.exp(-6 * dt)); } P.vel.set(slamKeep.x * .8, -T.slamV, slamKeep.z * .8); slamHit(); if (P.state !== 'slam') return; }
        sweep(dt); return;
      }
      if (lockT <= 0) { steer(dt, false); if (mag && P.state !== 'longjump') turnSmooth(wish.x, wish.z, dt, 13); }
      const cut = held || sure > 0; if (sure < 1 && sure > 0) sure = Math.max(0, sure - dt);
      P.vel.y = Math.max(-T.maxFall, P.vel.y - gravity(P.vel.y, P.vel.y > T.apexV ? cut : (I.jump.down && on)) * dt);
      const vyBefore = P.vel.y; sweep(dt); if (P.state === 'bounce' && P.stateTime < dt) return;
      if (P.grounded) return; wallCo -= dt;
      if (P.touchWall && !(P.state === 'ring' && P.stateTime < .1)) {
        if (mantle()) return;
        if (mag && wish.dot(wallN) < -.4 && vyBefore < 0 && wallTall()) { P.vel.y = Math.max(P.vel.y, -T.wallSlide); set('wall'); faceDir(wallN.x, wallN.z); wallCo = .13; } else if (wallTall()) wallCo = Math.max(wallCo, .07);
      }
      if (P.state === 'wall' && wallCo <= .11) set('air');
      if (P.stateTime > .32 && (P.state === 'ring' || P.state === 'jump' || P.state === 'flutter' || P.state === 'bounce') && P.vel.y < 1) set('air'); if (P.state === 'hurt' && hurtT <= 0) set('air'); if (['idle', 'run', 'skid', 'slide'].includes(P.state)) set('air');
    }
  }
  // Pressing jump a moment before touching down means "jump when I land", not "spend my air jump".
  function nearGround() { if (P.vel.y > -2.5) return false; const t = Math.min(.1, G.input.jump.buffer), g = G.physics.raycast(ro.set(P.pos.x, P.pos.y + .2, P.pos.z), DOWN, .2 - P.vel.y * t); return !!g && g.normal.y > T.slopeMin; }
  function wallTall() { for (const y of [.5, 1.35]) { const g = G.physics.raycast(ro.set(P.pos.x, P.pos.y + y, P.pos.z), a1.copy(wallN).negate(), .75, notSolid); if (!g || Math.abs(g.normal.y) > .4) return false; } return true; }
  function turnSmooth(x, z, dt, r) { const d = wrap(Math.atan2(x, z) - P.yaw); turnTo(P.yaw + d * (1 - Math.exp(-r * dt))); }
  function slamHit() { for (const t of G.targets.list) { if (!t.active) continue; const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, dy = P.pos.y - t.pos.y; if (Math.hypot(dx, dz) < t.radius + .7 && dy > -t.radius && dy < t.radius + .6) { zipDir.copy(DOWN); zipSpeed = slamKeep.length(); ring(t, 'slam'); return; } } }
  const K = { wish, C, get mag() { return mag; }, clapperStep, doThrow, aim: findAim, set, turn: turnSmooth, push: bodyPush, refill() { airJumps = airThrows = 1; wallUsed = false; }, lift() { leaveGround(); }, end: endChain, sweep, face: faceDir, latch, zip: startZip, ring, jump, feet, clear, room(p = P.pos) { a3.set(p.x, p.y + LIFT, p.z); return !G.physics.capsule(a3, T.radius, CAP); }, get hurtT() { return hurtT; }, set lock(v) { lockT = v; }, set sure(v) { sure = v; } };
  function swimStep(dt, on) {
    const I = G.input; clapperStep(dt); set('swim'); const up = on ? (I.take('jump') ? 1 : 0) : 0; if (up) { P.vel.y = Math.max(P.vel.y, 0) * .4 + 7.5; P.stateTime = 0; G.events.emit('player:stroke', { pos: P.pos.clone() }); }
    toward(wish.x * mag * 8.5, wish.z * mag * 8.5, mag ? 26 : 8, dt); P.vel.y -= (I.jump.down && on ? 3.2 : 6.5) * dt; if (I.slam.down && on) P.vel.y -= 16 * dt; P.vel.y = clamp(P.vel.y * Math.exp(-.5 * dt), I.slam.down ? -11 : -5, 10); if (mag) turnSmooth(wish.x, wish.z, dt, 6);
    P.grounded = false; const s0 = P.state; const y0 = P.pos.y; a2.copy(P.vel); P.pos.addScaledVector(P.vel, dt); const g = feet(LIFT, .02, y0); if (g && P.pos.y < g.point.y) { P.pos.y = g.point.y; P.vel.y = Math.max(0, P.vel.y); } const c = bodyPush(); if (c) { P.pos.add(c.push); const i = P.vel.dot(c.normal); if (i < 0) P.vel.addScaledVector(c.normal, -i); } P.state = s0;
  }
  return P;
}
