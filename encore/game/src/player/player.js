// The bull. Heading and velocity are separate things: at a trot he goes where he looks, at speed he has to be steered, in a drift he slides. Owned by Juno.
import * as THREE from 'three';
import { TUNE as T, METRICS, gravity, launchSpeed } from './metrics.js';
import { createCup, CUP } from './cup.js';
import { createHaptics } from './haptics.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DOWN = V(0, -1, 0), TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, wrap = a => a - TAU * Math.round(a / TAU);
const PROBES = [[0, 0]]; for (let i = 0; i < 8; i++) PROBES.push([Math.cos(i * TAU / 8) * .62, Math.sin(i * TAU / 8) * .62]);
const notSolid = m => m.userData.ghost || m.userData.oneWay;

export default function create(G) {
  G.haptics = createHaptics(G);
  const wish = V(), ro = V(), a1 = V(), a2 = V(), contacts = [], nose = V(), wallN = V(), moverVel = V(), safe = [];
  let mag = 0, mover = null, coyote = 0, press = -1, chargeOn = false, coastT = 0, driftT = 0, driftSide = 1, boostT = 0, buttCd = 0, lockT = 0, invuln = 0, stompFrom = 0, stepAcc = 0, safeT = 0, cine = false, sinceSmash = 9, rampLevel = 0, airT = 0, leapSpeed = 0, lastV = 0, thrust = 0, clonkCd = 0, wallCd = 0, fallCd = 0, steerLock = 0, skimYaw = 0, skimNX = 0, skimNZ = 0, spinT = 0;
  const P = {
    pos: V(), vel: V(), facing: V(0, 0, -1), yaw: Math.PI, grounded: false, groundNormal: V(0, 1, 0), groundMover: null, surface: 'wood', state: 'idle', prevState: 'idle', stateTime: 0, speed: 0,
    charge: 0, rampage: 0, drift: 0, driftPower: 0, lean: 0, accelF: 0, turn: 0, boost: 0, health: 4, maxHealth: 4, invulnerable: false, visualOffset: 0, metrics: METRICS, tune: T, nose, wish,
    get moving() { return mag; }, get canAct() { return playing() && lockT <= 0; },
    launch(v, { state = 'fall' } = {}) { P.vel.copy(v); leave(); set(state); },
    hurt({ damage = 1, from = null, knock = 9 } = {}) {
      if (invuln > 0 || cine || G.game.state !== 'playing') return false; P.health = Math.max(0, P.health - damage); invuln = 1.4; G.hitstop(.08); G.cam?.shake?.(.55, .35); G.haptics.play('hurt');
      if (from) a1.set(P.pos.x - from.x, 0, P.pos.z - from.z); else a1.copy(P.facing).negate(); if (a1.lengthSq() < 1e-4) a1.copy(P.facing).negate(); a1.normalize(); const k = knock * (1 + Math.max(0, P.speed - T.trot) * .05);   // the faster you met it, the further you fly
      P.vel.set(a1.x * k, 6.5, a1.z * k); leave(); lockT = .5; endCharge(); P.rampage *= .5; set('hurt'); P.cup.bump(.45, 'hit'); G.events.emit('player:hurt', { health: P.health, damage, from }); if (P.health <= 0) { set('dead'); G.game.die('hurt'); } return true;
    },
    // Met something that says no. The bull stops dead, sits back and sees stars.
    clonk({ from = null, back = T.clonkBack, quiet = false } = {}) {
      if (clonkCd > 0 || cine || P.state === 'dead') return false; clonkCd = .5; const hit = P.speed; if (from) a1.set(P.pos.x - from.x, 0, P.pos.z - from.z).normalize(); else a1.copy(P.facing).negate(); P.vel.set(a1.x * back, P.grounded ? 3.2 : Math.max(P.vel.y, 1), a1.z * back); leave(); lockT = T.clonkTime; endCharge(); P.rampage *= .7; set('clonk'); P.cup.bump(.35, 'clonk');
      G.hitstop(quiet ? .03 : .07); G.cam?.shake?.(clamp(hit / 26, .2, .7), .3); G.haptics.play('clonk'); G.events.emit('player:clonk', { pos: nose.clone(), speed: hit }); return true;
    },
    heal(n = 1) { P.health = Math.min(P.maxHealth, P.health + n); }, addRampage(x) { P.rampage = clamp(P.rampage + x, 0, 1); sinceSmash = 0; },
    teleport(p, yaw = 0) { P.pos.copy(p); P.vel.set(0, 0, 0); turnTo(yaw); P.grounded = false; mover = P.groundMover = null; endCharge(); lockT = 0; P.drift = P.driftPower = P.lean = P.speed = 0; press = -1; P.visualOffset = 0; safe.length = 0; for (const n of ['jump', 'charge', 'plant']) if (G.input?.[n]) G.input[n].buffer = 0; const g = G.physics.raycast(ro.set(p.x, p.y + .8, p.z), DOWN, 1.8); if (g) { P.pos.y = g.point.y; P.grounded = true; P.surface = g.mesh.userData.surface || 'wood'; } set(P.grounded ? 'idle' : 'fall'); placeNose(); },
    revive() { P.health = P.maxHealth; P.rampage = 0; invuln = 1.2; P.cup.rattle = 0; set(P.grounded ? 'idle' : 'fall'); },
    setCine(b) { cine = b; if (b) { P.vel.set(0, 0, 0); P.speed = 0; endCharge(); set('cine'); } else set(P.grounded ? 'idle' : 'fall'); },
    carry() { if (!mover || !P.grounded || !mover.moved || mover.enabled === false) return; P.pos.applyMatrix4(mover.delta); const e = mover.delta.elements, dy = Math.atan2(e[8], e[10]); if (Math.abs(dy) > 1e-6) turnTo(P.yaw + dy); },
    levelStart() { cine = false; P.health = P.maxHealth; P.rampage = 0; rampLevel = 0; P.cup.held = false; if (G.game.phase === 'down') P.cup.take(); },
    step, frame(dt, real) { P.visualOffset *= Math.exp(-15 * real); assist(); },
  };
  P.cup = createCup(G, P);
  const set = s => { if (P.state !== s) { P.prevState = P.state; P.state = s; P.stateTime = 0; } }, playing = () => G.game.state === 'playing' && !cine;
  const turnTo = y => { P.yaw = wrap(y); P.facing.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); }, placeNose = () => nose.set(P.pos.x + P.facing.x * T.radius, P.pos.y + .95, P.pos.z + P.facing.z * T.radius), leave = () => { P.grounded = false; P.groundMover = mover = null; coyote = 0; };
  function endCharge() { if (chargeOn) { chargeOn = false; G.events.emit('charge', { on: false }); } P.charge = 0; if (P.state === 'drift') { P.drift = 0; G.events.emit('player:drift', { on: false, boost: 0 }); } driftT = 0; }
  function assist() { const s = G.save.data.settings, m = 4 + (s.assistHits || 0); if (P.maxHealth !== m) { P.health = clamp(P.health + Math.max(0, m - P.maxHealth), 0, m); P.maxHealth = m; } const st = G.game?.state; if (st === 'playing' || st === 'dead') G.time.scale = s.assistSpeed || 1; }
  let runIn = 0; P.runIn = (s, v = 17) => { runIn = s; P.vel.set(P.facing.x * v, 0, P.facing.z * v); };   // the first two seconds of the day: he is already coming. Any stick steers him, letting go lets him run on
  function stick() { if (!playing() || lockT > 0) { mag = 0; wish.set(0, 0, 0); return; } const m = G.input.move, y = G.cam?.yaw ?? Math.PI, s = Math.sin(y), c = Math.cos(y); wish.set(s * m.y - c * m.x, 0, c * m.y + s * m.x); mag = Math.min(1, wish.length()); if (mag > .05) wish.normalize(); else { mag = 0; wish.set(0, 0, 0); } if (steerLock > 0 && mag) { const sx = Math.sin(skimYaw), sz = Math.cos(skimYaw); if (wish.x * sx + wish.z * sz > -.75 && wish.x * skimNX + wish.z * skimNZ < .3) wish.set(sx, 0, sz); } }
  const angleTo = (x, z) => wrap(Math.atan2(x, z) - P.yaw), hspeed = () => Math.hypot(P.vel.x, P.vel.z), ramp = () => Math.min(3, Math.floor(P.rampage * 3.999));

  // ---- collision -------------------------------------------------------------------------------------------------------
  function push(ox, r, h, lift) { a1.set(P.pos.x + P.facing.x * ox, P.pos.y + lift, P.pos.z + P.facing.z * ox); contacts.length = 0; return G.physics.capsule(a1, r, h - lift, contacts); }
  // How high the floor rises under this part of the body, if it is stairs or a ramp and not a wall. Lets a 2.6 m long animal climb.
  function rise(ox, r) {
    if (!P.grounded) return 0; const d = ox + Math.sign(ox) * r * .95, probe = k => { const g = G.physics.raycast(ro.set(P.pos.x + P.facing.x * d * k, P.pos.y + 1.7, P.pos.z + P.facing.z * d * k), DOWN, 1.75, notSolid); return g && g.normal.y > T.slopeMin ? g : null; };
    const g = probe(1); if (!g) return 0; const up = g.point.y - P.pos.y; if (up < .05) return 0; if (g.normal.y < .985 && up <= Math.abs(d) * 1.1) return up; const m = probe(.5), mu = m ? m.point.y - P.pos.y : 0; return mu <= .62 && up - mu <= .62 ? up : 0;
  }
  function sweep(dt) {
    const dist = P.vel.length() * dt, n = Math.max(1, Math.ceil(dist / .24)), s = dt / n; for (let i = 0; i < n; i++) {
      const y0 = P.pos.y, bouncing = P.state === 'clonk' || P.state === 'hurt'; P.pos.addScaledVector(P.vel, s); if (!P.grounded && P.vel.y <= 0) land(y0); placeNose(); stock(); lifts[0] = rise(...BODY[0]); lifts[1] = rise(...BODY[1]);
      for (let k = 0; k < 3; k++) { let any = false; for (let bi = 0; bi < 2; bi++) { const [ox, r, h] = BODY[bi], c = push(ox, r, h + lifts[bi], T.step + .02 + lifts[bi]); if (!c) continue; any = true; P.pos.x += c.push.x; P.pos.z += c.push.z; if (!P.grounded) P.pos.y += c.push.y;
        for (const { normal: q, mesh } of contacts) {
          if (mesh?.userData.hazard) P.hurt({ damage: 1, from: a2.copy(P.pos).addScaledVector(q, -1) }); if (P.grounded) { q.y = 0; if (q.lengthSq() < .01) continue; q.normalize(); } const into = -P.vel.dot(q); if (into <= 0) continue; wallN.copy(q);
          if (P.grounded && ox > 0 && mag && into > 1 && Math.abs(q.y) < .4 && scramble()) return;                             // knee-high lip: up and over, without losing the run
          if (P.grounded && Math.abs(q.y) < .4 && !bouncing && hspeed() > 8 && wall(q, into)) return;               // building, not goods: skim or bounce, never stars
          P.vel.addScaledVector(q, into); if (into > 5 && Math.abs(q.y) < .4 && wallCd <= 0) { wallCd = .3; P.cup.bump(clamp((into - 4) * .06, .05, .4), 'wall'); G.events.emit('player:scrape', { pos: nose.clone(), speed: into }); }
        } } if (!any) break; }
      if (P.state === 'clonk' && !bouncing) break;
    }
  }
  const lifts = [0, 0], BODY = [[-T.tail, T.radius * .92, T.height], [T.nose, T.noseR, T.height]], SI = { pos: P.pos, radius: T.radius, height: T.height, vel: P.vel, speed: 0, facing: P.facing, state: '', nose, noseR: T.noseR, cup: false };
  // Full tilt into the building. At a slant he skims along it; head-on he bounces and swings round to the open side, still able to charge.
  function wall(q, into) {
    const sp = hspeed(), c = into / sp; if (into < 4) return false; skimNX = q.x; skimNZ = q.z; let tx = -q.z, tz = q.x; const along = P.vel.x * tx + P.vel.z * tz;
    if (c < .82) { if (along < 0) { tx = -tx; tz = -tz; } const s = sp * (1 - .22 * c), y = Math.atan2(tx, tz); P.vel.x = tx * s + q.x * .6; P.vel.z = tz * s + q.z * .6; turnTo(P.yaw + clamp(wrap(y - P.yaw), -.35, .35)); steerLock = Math.max(steerLock, .16); if (c > .35) { skimYaw = y; G.cam?.swing?.(y, .5); } if (wallCd <= 0) { wallCd = .3; P.cup.bump(c * .3, 'wall'); G.cam?.shake?.(.12 + c * .15, .15); G.events.emit('player:scrape', { pos: nose.clone(), speed: into }); } return true; }
    const open = s => { const g = G.physics.raycast(a2.set(P.pos.x + q.x * .4, P.pos.y + 1.1, P.pos.z + q.z * .4), a1.set(tx * s, 0, tz * s), 14, notSolid); return g ? g.distance : 14; }, l = open(-1), r = open(1), sd = Math.abs(l - r) < 1.5 && Math.abs(along) > .5 ? Math.sign(along) : r > l ? 1 : -1; tx *= sd; tz *= sd; const y = Math.atan2(tx, tz), s = Math.max(6.5, sp * .45);
    P.vel.x = tx * s + q.x * 2.6; P.vel.z = tz * s + q.z * 2.6; skimYaw = y; steerLock = .5; spinT = .16; if (P.state === 'drift') { P.drift = 0; driftT = 0; G.events.emit('player:drift', { on: false, boost: 0 }); set(chargeOn ? 'charge' : 'trot'); } G.cam?.swing?.(y, .5); G.cam?.shake?.(clamp(sp / 34, .2, .6), .25); G.hitstop(.04); G.haptics.play('clonk', .7); P.cup.bump(.35, 'wall'); P.rampage *= .9; G.events.emit('player:bounce', { pos: nose.clone(), speed: into, normal: { x: q.x, z: q.z } }); return true;
  }
  // Everything breakable. Knox's grid says what broke and what refused; this turns it into feeling.
  function stock() {
    SI.speed = P.vel.length(); SI.state = P.state; SI.cup = P.cup.held; SI.butt = P.state === 'butt'; const r = G.stock?.collide?.(SI); if (!r) return; const n = r.n || {};
    if (r.broke) {
      const H = n.heavy || 0, M = n.medium || 0, L = n.light ?? r.broke; sinceSmash = 0; P.rampage = clamp(P.rampage + Math.min(.035, L * T.smashRamp.light) + M * T.smashRamp.medium + H * T.smashRamp.heavy, 0, 1);
      if (!P.cup.held && P.grounded && (chargeOn || P.state === 'drift')) { const add = Math.min(.9, L * T.smashSpeed.light) + M * T.smashSpeed.medium + H * T.smashSpeed.heavy, sp = hspeed(), to = Math.min(cap() + 1.5, sp + add); if (to > sp && sp > 1) { P.vel.x *= to / sp; P.vel.z *= to / sp; } }
      if (H) { G.hitstop(.07); G.cam?.shake?.(.5, .3); G.cam?.kick?.(7); G.haptics.play('heavy'); } else if (M) { G.hitstop(.03); G.cam?.shake?.(.26, .2); G.haptics.play('smash', 1.3); } else { G.cam?.shake?.(.1, .1); G.haptics.play('smash', .7); }
      if (P.cup.held) P.cup.bump(Math.min(.22, L * .035) + M * .2 + H * .4, 'smash');
    }
    if (r.push && (r.blocked || r.clonk)) { P.pos.x += r.push.x; P.pos.z += r.push.z; if (!P.grounded) P.pos.y += r.push.y; const l = Math.hypot(r.push.x, r.push.z); if (l > 1e-5) { const x = r.push.x / l, z = r.push.z / l, into = -(P.vel.x * x + P.vel.z * z); if (into > 0) { P.vel.x += x * into; P.vel.z += z * into; } } }
    if (r.clonk && P.state !== 'clonk') { if (P.cup.held && SI.speed < 11.5) { if (clonkCd > 0) return; P.cup.bump(.14, 'bump'); clonkCd = 1; G.events.emit('player:scrape', { pos: nose.clone(), speed: SI.speed }); } else P.clonk({}); }   // with the cup he pulls up short instead of ramming
  }
  function feet(up, drop) {
    let best = null; const top = P.pos.y + up; for (let i = 0; i < PROBES.length; i++) { if (i === 1 && best) break; const g = G.physics.raycast(ro.set(P.pos.x + PROBES[i][0], top, P.pos.z + PROBES[i][1]), DOWN, up + drop, m => m.userData.ghost || (m.userData.oneWay && P.vel.y > .5)); if (g && g.normal.y >= T.slopeMin && (!best || g.point.y > best.point.y)) best = g; } return best;
  }
  function land(y0) {
    const fell = Math.max(0, y0 - P.pos.y), g = feet(T.step + fell, .03); if (!g || g.point.y < P.pos.y - .03) return; const v = -P.vel.y, was = P.state; P.visualOffset -= Math.max(0, g.point.y - P.pos.y - fell); P.pos.y = g.point.y; P.grounded = true; mover = P.groundMover = g.mover; P.groundNormal.copy(g.normal); P.surface = g.mesh.userData.surface || 'wood'; P.vel.y = 0;
    if (mover) { G.physics.pointVelocity(mover, P.pos, moverVel); P.vel.x -= moverVel.x; P.vel.z -= moverVel.z; }
    G.events.emit('player:land', { speed: v, surface: P.surface, pos: P.pos.clone(), stomp: was === 'stomp' }); if (was === 'stomp') return stompLand(g); P.cup.bump(v > 23 ? 1.2 : clamp((v - CUP.lands) * CUP.landK, 0, .5), 'landing'); if (v > 14) { G.cam?.shake?.(clamp(v / 60, .1, .4), .2); G.haptics.play('land', v / 20); }
    if (was !== 'dead' && was !== 'cine') { if (lockT > 0 && (was === 'hurt' || was === 'clonk')) return; set(hspeed() > 2 && mag ? (chargeOn ? 'charge' : 'trot') : 'land'); }
  }
  function snap() {
    const g = feet(T.step + .05, T.snap); if (!g) { const m = mover; P.grounded = false; coyote = T.coyote; if (m) { G.physics.pointVelocity(m, P.pos, moverVel); P.vel.add(moverVel); } mover = P.groundMover = null; return; }
    const dy = g.point.y - P.pos.y; if (Math.abs(dy) > .05 + P.speed * .022) P.visualOffset = clamp(P.visualOffset - dy, -.5, .5); P.pos.y = g.point.y; P.groundNormal.lerp(g.normal, .3).normalize(); P.surface = g.mesh.userData.surface || 'wood'; if (g.mesh.userData.hazard) P.hurt({ damage: 1 });
    if (g.mover !== mover) { if (mover) { G.physics.pointVelocity(mover, P.pos, moverVel); P.vel.x += moverVel.x; P.vel.z += moverVel.z; } mover = P.groundMover = g.mover; if (mover) { G.physics.pointVelocity(mover, P.pos, moverVel); P.vel.x -= moverVel.x; P.vel.z -= moverVel.z; } }
  }
  function scramble() {
    if (lockT > 0 || P.state === 'butt' || P.groundNormal.y < .97) return false; const x = P.facing.x, z = P.facing.z, g = G.physics.raycast(ro.set(P.pos.x + x * 1.75, P.pos.y + 1.5, P.pos.z + z * 1.75), DOWN, 1.5, notSolid); if (!g || g.normal.y < .85) return false; const up = g.point.y - P.pos.y; if (up < T.step - .05 || up > .95) return false;
    a1.set(P.pos.x + x * 1.7, g.point.y + .15, P.pos.z + z * 1.7); if (G.physics.capsule(a1, .6, 1.4)) return false; const s = Math.max(5, hspeed()); P.vel.set(x * s, launchSpeed(up + .3), z * s); leave(); leapSpeed = Math.max(s, T.trot); P.cup.bump(.08, 'hop'); set('leap'); G.events.emit('player:scramble', { pos: P.pos.clone() }); return true;
  }
  function mantle() {                                        // front hooves over the edge: scramble up instead of sliding off
    if (!mag || P.vel.y > 4 || P.vel.y < -16 || lockT > 0) return; const x = wish.x, z = wish.z; if (x * wallN.x + z * wallN.z > -.3) return; const g = G.physics.raycast(ro.set(P.pos.x + x * 1.35, P.pos.y + T.mantle + .6, P.pos.z + z * 1.35), DOWN, T.mantle + .6); if (!g || g.normal.y < .8) return; const up = g.point.y - P.pos.y; if (up < .08 || up > T.mantle) return;
    a1.set(P.pos.x + x * 1.3, g.point.y + .12, P.pos.z + z * 1.3); if (G.physics.capsule(a1, .6, 1.4)) return; P.vel.y = launchSpeed(up + .35); const s = Math.max(4.5, Math.min(hspeed(), 10)); P.vel.x = x * s; P.vel.z = z * s; set('leap'); G.events.emit('player:scramble', { pos: P.pos.clone() });
  }

  // ---- actions ---------------------------------------------------------------------------------------------------------
  const cap = () => T.charge + P.rampage * T.rampSpeed;
  function leap() {
    let s = hspeed(); const m = mover; if (P.state === 'drift') release(true); s = hspeed(); const l = T.leapMinH; if (mag && s < l) { P.vel.x = wish.x * l; P.vel.z = wish.z * l; turnTo(Math.atan2(wish.x, wish.z)); s = l; } leapSpeed = Math.max(s, T.trot); P.vel.y = T.leapV; leave(); if (m) { G.physics.pointVelocity(m, P.pos, moverVel); P.vel.x += moverVel.x; P.vel.z += moverVel.z; P.vel.y += clamp(moverVel.y, 0, 10); }
    set('leap'); G.events.emit('player:leap', { speed: s, pos: P.pos.clone() });
  }
  function butt() {
    buttCd = T.buttCool; if (P.cup.held) { set('kick'); lockT = 0; a1.copy(P.pos).addScaledVector(P.facing, -1.7); a1.y += .6; G.stock.blast?.({ pos: a1.clone(), radius: 1.9, power: .6, dir: P.facing.clone().negate(), source: 'kick' }); P.cup.bump(.04, 'kick'); G.events.emit('player:kick', { pos: a1.clone(), dir: P.facing.clone().negate() }); return; }
    set('butt'); if (mag) turnTo(P.yaw + clamp(angleTo(wish.x, wish.z), -.9, .9)); const s = Math.max(hspeed(), T.buttSpeed); P.vel.x = P.facing.x * s; P.vel.z = P.facing.z * s; G.events.emit('player:butt', { pos: nose.clone(), dir: P.facing.clone() });
  }
  function release(quiet = false) {                          // let go of the drift: the horns fire you out of the corner
    const k = clamp(driftT / T.boostFull, 0, 1), side = P.drift, boost = driftT > .12 ? lerp(T.boostMin, T.boostMax, k) : 0; P.drift = 0; P.driftPower = 0; driftT = 0; const s = clamp(Math.max(hspeed(), T.trot * (boost ? 1 : 0)) + boost, 0, T.maxSpeed); if (boost) { P.vel.x = P.facing.x * s; P.vel.z = P.facing.z * s; boostT = .45; P.boost = k; G.cam?.kick?.(4 + k * 7); G.haptics.play('boost', .5 + k * .6); if (k >= 1) sinceSmash = Math.min(sinceSmash, .5); }
    G.events.emit('player:drift', { on: false, boost: boost ? k : 0, side }); if (!quiet) set(s > T.trot + .5 ? 'charge' : 'trot');
  }
  function stompLand(g) {
    const h = Math.max(0, stompFrom - P.pos.y), k = clamp(h / 7, 0, 1), r = T.stompR + k * 1.8; set('land'); P.vel.multiplyScalar(.45); lockT = .13; const pos = P.pos.clone(); G.hitstop(.05); G.cam?.shake?.(.45 + k * .35, .35); G.haptics.play('stomp', .7 + k * .4); P.cup.bump(.4 + k * .3, 'stomp'); G.events.emit('player:stomp', { pos, radius: r, power: .55 + k * .45, mesh: g.mesh, mover: g.mover }); const b = G.stock.blast?.({ pos, radius: r, power: .55 + k * .45, source: 'stomp' }); if (b?.broke) P.addRampage(Math.min(.2, b.broke * .012));
  }
  function remember(dt) { if ((safeT -= dt) > 0 || mover || P.state === 'clonk') return; safeT = .3; for (let i = 0; i < 4; i++) { const g = G.physics.raycast(ro.set(P.pos.x + Math.cos(i * TAU / 4) * 1.6, P.pos.y + 1, P.pos.z + Math.sin(i * TAU / 4) * 1.6), DOWN, 1.8); if (!g || g.mover || g.mesh.userData.hazard || g.normal.y < .8) return; } safe.push([P.pos.clone(), P.yaw]); if (safe.length > 5) safe.shift(); }
  function fell() {
    if (G.game.state !== 'playing' || fallCd > 0) return; fallCd = .5; if (!G.save.data.settings.assistNoFall) { P.health--; G.events.emit('player:hurt', { health: P.health, fall: true }); } P.cup.bump(.6, 'fall'); if (G.game.state !== 'playing') return; if (P.health <= 0) { set('dead'); G.game.die('fall'); return; }
    const hp = P.health, s = safe[safe.length - 3] || safe[0], to = s ? s[0].clone() : G.game.checkpoint.pos.clone(), y = s ? s[1] : G.game.checkpoint.yaw; P.teleport(to, y); P.health = hp; invuln = 1.5; G.cam?.snap?.(); G.events.emit('player:respawn', { soft: true });
  }
  P.fell = fell;

  // ---- one slice -------------------------------------------------------------------------------------------------------
  function step(dt) {
    if (!G.game.level) return; P.stateTime += dt; invuln = Math.max(0, invuln - dt); P.invulnerable = invuln > 0; buttCd -= dt; clonkCd -= dt; wallCd -= dt; fallCd -= dt; boostT -= dt; steerLock -= dt; if (spinT > 0) { spinT -= dt; turnTo(P.yaw + wrap(skimYaw - P.yaw) * Math.min(1, dt * 22)); } sinceSmash += dt; P.boost = boostT > 0 ? P.boost : 0; if (P.pos.y < G.game.level.killY) { if (!cine) fell(); return; }
    if (sinceSmash > T.rampHold) P.rampage = Math.max(0, P.rampage - T.rampFade * dt * (P.cup.held ? 3 : 1)); const rl = ramp(); if (rl !== rampLevel) { rampLevel = rl; G.events.emit('rampage', { level: rl }); } if (G.game.stats) G.game.stats.bestRampage = Math.max(G.game.stats.bestRampage || 0, P.rampage);
    P.cup.step(dt); if (cine) { P.speed = hspeed(); return; }
    const I = G.input, on = playing(); stick(); if (runIn > 0) { runIn -= dt; if (!mag && on && lockT <= 0) { mag = 1; wish.copy(P.facing).setY(0).normalize(); } } if (lockT > 0 && (lockT -= dt) <= 0 && (P.state === 'clonk' || P.state === 'hurt')) set(P.grounded ? 'idle' : 'fall'); const free = on && lockT <= 0 && P.state !== 'dead', yaw0 = P.yaw, v0 = hspeed(); if (P.grounded) coyote = T.coyote; else coyote -= dt;
    // charge button: press leans in at once; let go early and it was a butt
    if (free && I.charge.buffer > 0 && I.charge.pressed !== undefined) { if (I.take('charge')) press = 0; } if (press >= 0) { press += dt; if (!I.charge.down) { if (press < T.tap && buttCd <= 0 && P.grounded && P.state !== 'drift') butt(); press = -1; } }
    const want = free && (I.charge.down || runIn > 0) && P.state !== 'butt' && P.state !== 'kick';
    if (free && I.jump.buffer > 0 && (P.grounded || coyote > 0) && P.state !== 'stomp') { I.jump.buffer = 0; leap(); }
    if (free && I.plant.buffer > 0) { if (!P.grounded && coyote <= 0 && P.state !== 'stomp') { I.plant.buffer = 0; stompFrom = P.pos.y; set('stomp'); endCharge(); P.vel.y = 3; G.events.emit('player:stompstart', {}); } else if (P.grounded && P.state !== 'drift' && v0 > T.driftMin && P.state !== 'kick') { I.plant.buffer = 0; driftT = 0; driftSide = mag ? Math.sign(angleTo(wish.x, wish.z)) || 1 : driftSide; set('drift'); G.events.emit('player:drift', { on: true, side: driftSide, pos: P.pos.clone() }); } }
    if (P.grounded) ground(dt, I, want, free); else air(dt, free);
    P.speed = hspeed(); const c = P.speed > T.trot + .4 && (chargeOn || boostT > 0 || P.state === 'drift') ? clamp((P.speed - T.trot) / (T.charge - T.trot), 0, 1) : 0; P.charge += (c - P.charge) * Math.min(1, dt * 12);
    P.turn += (wrap(P.yaw - yaw0) / dt - P.turn) * Math.min(1, dt * 14); P.lean += (clamp(P.turn * P.speed * .012, -.55, .55) - P.lean) * Math.min(1, dt * 10); P.accelF += ((P.speed - v0) / dt - P.accelF) * Math.min(1, dt * 12);
  }
  function ground(dt, I, want, free) {
    let sp = hspeed(); const st = P.state;
    if (st === 'clonk' || st === 'hurt' || st === 'dead' || !free) { const k = Math.max(0, sp - (st === 'land' ? 20 : 26) * dt) / (sp || 1); P.vel.x *= k; P.vel.z *= k; }
    else if (st === 'butt') { if (P.stateTime > T.buttTime) set(mag ? 'trot' : 'idle'); else if (P.stateTime > T.buttTime * .55) { const k = Math.max(0, sp - 30 * dt) / (sp || 1); P.vel.x *= k; P.vel.z *= k; } }
    else if (st === 'kick') { const k = Math.max(0, sp - 22 * dt) / (sp || 1); P.vel.x *= k; P.vel.z *= k; if (P.stateTime > T.kickTime) set(mag ? 'trot' : 'idle'); }
    else if (st === 'drift') drift(dt, I, sp);
    else if (st === 'skid') { const k = Math.max(0, sp - T.skidBrake * dt); P.vel.x *= k / (sp || 1); P.vel.z *= k / (sp || 1); if (mag) { const d = angleTo(wish.x, wish.z); turnTo(P.yaw + clamp(d, -9 * dt, 9 * dt)); } if (k < 2.5 || !mag) { if (mag) { P.vel.x = P.facing.x * 3; P.vel.z = P.facing.z * 3; } set(mag ? 'trot' : 'idle'); } }
    else {
      const reverse = mag && sp > 6 && (P.vel.x * wish.x + P.vel.z * wish.z) / sp < -.5; if (reverse) { endCharge(); set('skid'); G.events.emit('player:skid', { pos: P.pos.clone(), speed: sp }); return finish(dt); }
      if (want && (mag || sp > 3 || press > T.tap)) {
        if (!chargeOn) { chargeOn = true; coastT = 0; if (sp < T.trot + T.chargeKick) { const s = Math.max(sp + T.chargeKick, Math.min(T.trot, sp + 4)); if (mag && sp < 4) turnTo(P.yaw + clamp(angleTo(wish.x, wish.z), -1.2, 1.2)); sp = s; } G.events.emit('charge', { on: true }); }
        const top = cap(), acc = sp < T.trot ? T.trotAccel * .8 : T.chargeAccel * (P.rampage > .5 ? 1.25 : 1); sp = sp < top ? Math.min(top, sp + acc * dt) : Math.max(top, sp - 5 * dt); steer(dt, lerp(T.turnTrot, T.turnCharge, clamp((sp - T.trot) / (T.charge - T.trot), 0, 1))); aim(sp); set('charge');
      } else {
        if (chargeOn) endCharge(); if (mag) { const goal = T.trot * mag; steer(dt, lerp(T.turnTrot, T.turnCharge, clamp((sp - T.trot) / 9, 0, 1)) * (sp < 3 ? 1.7 : 1)); const off = Math.abs(angleTo(wish.x, wish.z)), g2 = goal * clamp(1.25 - off * .55, .25, 1); sp = sp < g2 ? Math.min(g2, sp + T.trotAccel * dt) : Math.max(g2, sp - (sp > T.trot + .5 ? (boostT > 0 ? 3 : 14) : 30) * dt); aim(sp); set(sp > T.trot + 2 && boostT > 0 ? 'charge' : 'trot'); }
        else { const over = sp > T.trot + 1; sp = Math.max(0, sp - T.brake * dt); if (sp > .01) { const k = sp / hspeed(); P.vel.x *= k; P.vel.z *= k; } else P.vel.x = P.vel.z = 0; if (over && st !== 'skid' && sp > T.trot) set('charge'); if (sp < 1 && (st !== 'land' || P.stateTime > .16)) set('idle'); }
      }
      const n = P.groundNormal; if (n.y < .985 && sp > 1 && !(P.cup.held && !chargeOn)) { const s2 = hspeed(), sl = (P.vel.x * n.x + P.vel.z * n.z) / s2, k = clamp(s2 + sl * 14 * dt, 0, T.maxSpeed) / s2; P.vel.x *= k; P.vel.z *= k; }
    }
    finish(dt);
  }
  function finish(dt) {
    P.vel.y = 0; sweep(dt); if (P.grounded) { snap(); remember(dt); } const sp = hspeed(); if (P.grounded && sp > 1.5 && P.state !== 'drift' && P.state !== 'skid') { stepAcc += sp * dt; const stride = sp > 12 ? 3.4 : 1.7; if (stepAcc > stride) { stepAcc = 0; G.events.emit('player:step', { surface: P.surface, pos: P.pos.clone(), speed: sp, gallop: sp > 12 }); } }
  }
  const steer = (dt, rate) => { if (mag) { const d = angleTo(wish.x, wish.z); turnTo(P.yaw + clamp(d, -rate * dt, rate * dt)); } };
  // hooves grip: velocity swings to where the body points, quickly but not at once
  const aim = sp => { const s0 = hspeed(); if (s0 < 1.5) { P.vel.x = P.facing.x * sp; P.vel.z = P.facing.z * sp; return; } const va = Math.atan2(P.vel.x, P.vel.z), d = wrap(P.yaw - va), a = va + d * .3; P.vel.x = Math.sin(a) * sp; P.vel.z = Math.cos(a) * sp; };
  function drift(dt, I, sp) {
    driftT += dt; P.driftPower = clamp(driftT / T.boostFull, 0, 1); const slick = P.surface === 'carpet' ? 2 : P.surface === 'marble' ? .85 : 1, va = Math.atan2(P.vel.x, P.vel.z); if (mag) { const s = angleTo(wish.x, wish.z); if (Math.abs(s) > .25) driftSide = Math.sign(s); }
    let yaw = P.yaw + (mag ? clamp(angleTo(wish.x, wish.z), -T.driftYaw * dt, T.driftYaw * dt) : 0); const slip = clamp(wrap(yaw - va), -T.driftSlip, T.driftSlip); turnTo(va + slip); const v2 = va + clamp(slip, -1, 1) * Math.min(1, T.driftGrip * slick * dt), s2 = Math.max(0, sp - (T.driftDrag * slick + (mag ? 0 : 16)) * dt); P.vel.x = Math.sin(v2) * s2; P.vel.z = Math.cos(v2) * s2; P.drift = slip / T.driftSlip;
    if (!I.plant.down) release(); else if (s2 < 3) { P.drift = 0; P.driftPower = 0; driftT = 0; G.events.emit('player:drift', { on: false, boost: 0 }); set('idle'); }
  }
  function air(dt, free) {
    const st = P.state; if (st === 'stomp') { if (P.stateTime < T.stompWind) { P.vel.y = 2; P.vel.x *= 1 - 5 * dt; P.vel.z *= 1 - 5 * dt; } else P.vel.y = -T.stompV; sweep(dt); return; }
    if (free && mag) { const s = hspeed(), top = Math.max(leapSpeed, T.trot); P.vel.x += wish.x * T.airAccel * dt; P.vel.z += wish.z * T.airAccel * dt; const s2 = hspeed(), lim = Math.max(s, Math.min(top, T.trot)); if (s2 > lim) { P.vel.x *= lim / s2; P.vel.z *= lim / s2; } steer(dt, s > 11 ? T.airTurn * .7 : T.airTurn * 1.6); }
    P.vel.y = Math.max(-T.maxFall, P.vel.y - gravity(P.vel.y) * dt); wallN.set(0, 0, 0); sweep(dt); if (P.grounded) return; if (wallN.lengthSq() > .1) mantle(); if (st === 'leap' && P.vel.y < -2) set('fall'); if (['idle', 'trot', 'charge', 'skid', 'land', 'butt', 'kick'].includes(P.state)) set('fall'); if (P.state === 'drift') { P.drift = 0; driftT = 0; G.events.emit('player:drift', { on: false, boost: 0 }); set('fall'); }
  }
  return P;
}
