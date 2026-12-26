// Ansa on one steel blade. Speed is a thing you own: carving feeds it, straight lines spend it, slopes lend it. Owned by Juno.
import * as THREE from 'three';
import { TUNE as T, METRICS } from './metrics.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DOWN = V(0, -1, 0), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)), lerp = (a, b, t) => a + (b - a) * t;
export default function create(G) {
  const wish = V(), n = V(), ro = V(), a1 = V(), contacts = [], mv = V(); let mag = 0, diff = 0, coyote = 0, mover = null, landT = 0, strokeT = 0, side = 1, touchT = 0, cine = false, riseV = 0, liftV = 0, offY = 0, airV = 0, scrapeT = 0, revT = 0, climb = 0, gripT = 0, gripS = null, stuckT = 0, climbT = 0, pend = 0, restT = 0;
  const P = {
    pos: V(), vel: V(), facing: V(0, 0, -1), yaw: Math.PI, speed: 0, lean: 0, turn: 0, grounded: false, groundNormal: V(0, 1, 0), onProp: false, state: 'idle', prevState: 'idle', lastState: 'skate', stateTime: 0, coat: 4, maxCoat: 4, invulnerable: false, visualOffset: 0, metrics: METRICS, tune: T, wish, brake: 0, slope: 0, rising: 0,
    get moving() { return mag; },
    touch(from) { if (touchT > 0 || cine || G.game.state !== 'playing') return false; touchT = 1.6; P.coat--; G.events.emit('hunter:touch', { coat: P.coat, pos: P.pos.clone(), from }); G.hitstop(.12); G.cam?.shake?.(.5, .5); if (P.coat <= 0) { P.lastState = P.state; set('still'); P.vel.set(0, 0, 0); G.game.die(); return true; } const x = from ? P.pos.x - from.x : P.facing.x, z = from ? P.pos.z - from.z : P.facing.z, l = Math.hypot(x, z) || 1; P.vel.x = P.vel.x * .3 + x / l * 9; P.vel.z = P.vel.z * .3 + z / l * 9; if (P.grounded) { P.vel.y = 5; leave(); } set('hurt'); return true; },
    warm() { P.coat = P.maxCoat; G.events.emit('warm', {}); }, pay(k) { P.vel.x *= 1 - k; P.vel.z *= 1 - k; }, launch(v, state = 'jump') { P.vel.copy(v); leave(); set(state); },
    teleport(p, yaw = 0) { P.pos.copy(p); P.vel.set(0, 0, 0); turnTo(yaw); mover = null; P.speed = P.lean = 0; const g = floor(P.pos.y + 1.2); P.pos.y = Math.max(P.pos.y, g.y); P.grounded = P.pos.y - g.y < .5; if (P.grounded) P.pos.y = g.y; P.visualOffset = 0; for (const k of ['jump', 'lift']) if (G.input?.[k]) G.input[k].buffer = 0; G.line?.clear?.(); set(P.grounded ? 'idle' : 'fall'); },
    revive() { P.coat = P.maxCoat; touchT = 2.5; set('idle'); }, setCine(b) { cine = b; if (b) { P.vel.set(0, 0, 0); P.speed = 0; set('cine'); } else set('idle'); },
    carry() { if (!mover || !P.grounded || !mover.moved) return; P.pos.applyMatrix4(mover.delta); const e = mover.delta.elements, d = Math.atan2(e[8], e[10]); if (Math.abs(d) > 1e-6) turnTo(P.yaw + d); },
    levelStart() { cine = false; P.coat = P.maxCoat; }, step, frame(dt, real) { P.visualOffset *= Math.exp(-14 * real); const s = G.save.data.settings, m = 4 + (s.assistCoat || 0); if (m !== P.maxCoat) { P.coat = clamp(P.coat + Math.max(0, m - P.maxCoat), 1, m); P.maxCoat = m; } if (G.game.state === 'playing' || G.game.state === 'dead') G.time.scale = s.assistSpeed || 1; },
  };
  const set = s => { if (P.state !== s) { if (!['still', 'hurt', 'cine', 'land'].includes(P.state)) P.lastState = P.state; P.prevState = P.state; P.state = s; P.stateTime = 0; } }, turnTo = y => { P.yaw = wrap(y); P.facing.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); }, leave = () => { P.grounded = false; mover = null; P.onProp = false; }, hs = () => Math.hypot(P.vel.x, P.vel.z), playing = () => G.game.state === 'playing' && !cine;
  const solid = m => m.userData.ghost, soft = m => m.userData.ghost || (m.userData.oneWay && P.vel.y > .5);
  // Highest thing under the feet: the plain, or a prop's top.
  const F = { y: 0, prop: null }; function floor(from, r = 0) { F.y = G.ground.height(P.pos.x, P.pos.z); F.prop = null; const top = Math.max(from, F.y + .05), h = G.physics.raycast(ro.set(P.pos.x, from, P.pos.z), DOWN, Math.max(.1, from - F.y + .1), soft); if (h && h.point.y > F.y + .02 && h.normal.y > .5) { F.y = h.point.y; F.prop = h; } void top; void r; return F; }
  function stick() {
    if (!playing() || P.state === 'hurt') { mag = 0; wish.set(0, 0, 0); return; } const I = G.input, m = I.move; if (I.world) { wish.set(I.world.x, 0, I.world.z); }
    else { // walking: the stick means the screen. Skating: it means her own heading, so sideways is lean, forward is push, back is brake.
      const k = sm((P.speed - 3.5) / 4), y = (G.cam?.yaw ?? P.yaw) + wrap(P.yaw - (G.cam?.yaw ?? P.yaw)) * k, s = Math.sin(y), c = Math.cos(y); wish.set(s * m.y - c * m.x, 0, c * m.y + s * m.x); } mag = Math.min(1, wish.length()); if (mag > .06) wish.normalize(); else { mag = 0; wish.set(0, 0, 0); }
  }

  // ---- solid things ----------------------------------------------------------------------------------------------------
  function props() { for (let k = 0; k < 3; k++) { a1.set(P.pos.x, P.pos.y + T.step, P.pos.z); contacts.length = 0; const c = G.physics.capsule(a1, T.radius, T.height - T.step, contacts); if (!c) return; P.pos.x += c.push.x; P.pos.z += c.push.z; if (!P.grounded) P.pos.y += c.push.y; for (const { normal: q } of contacts) { if (P.grounded) { q.y = 0; if (q.lengthSq() < .01) continue; q.normalize(); } const into = -P.vel.dot(q); if (into > 0) { P.vel.addScaledVector(q, into * (into > 8 ? 1.12 : 1)); wall(q.x, q.z, into); climb = 0; } } } }
  function wall(x, z, into) { if (into > 5 && scrapeT <= 0) { scrapeT = .3; G.cam?.shake?.(clamp(into / 40, .08, .4), .2); G.events.emit('player:scrape', { pos: P.pos.clone(), speed: into }); } if (P.grounded && hs() > 4) { const y = Math.atan2(P.vel.x, P.vel.z); turnTo(P.yaw + clamp(wrap(y - P.yaw), -.3, .3)); } P.wallX = x; P.wallZ = z; P.wallT = .1; }
  // The sides of pillars and other cliffs in the plain are exact outlines, so she slides along the very line she drew.
  function cliffs(y0) {
    const g = G.ground; for (let i = 0; i < 8; i++) { const c = Math.cos(i * .7854), s = Math.sin(i * .7854), x = P.pos.x + c * T.radius, z = P.pos.z + s * T.radius, h = g.height(x, z); if (h < P.pos.y + T.step + (P.grounded ? .12 : 0)) continue; const here = g.top(P.pos.x, P.pos.z), there = g.top(x, z); if (here === there) continue;   // same bowl: a slope, not a wall
      let best = null, bd = 9; for (const q of [here, there]) if (q) { const p = q.poly; for (let a = 0, b = p.length - 1; a < p.length; b = a++) { const dx = p[a].x - p[b].x, dz = p[a].z - p[b].z, t = clamp(((P.pos.x - p[b].x) * dx + (P.pos.z - p[b].z) * dz) / (dx * dx + dz * dz || 1), 0, 1), ex = p[b].x + dx * t, ez = p[b].z + dz * t, d = Math.hypot(P.pos.x - ex, P.pos.z - ez); if (d < bd) { bd = d; best = { x: ex, z: ez }; } } }
      if (!best) continue; let nx = P.pos.x - best.x, nz = P.pos.z - best.z, l = Math.hypot(nx, nz); if (l < 1e-4) { nx = -c; nz = -s; l = 1; } nx /= l; nz /= l; if (nx * c + nz * s > .2) { nx = -nx; nz = -nz; bd = -bd; } P.pos.x = best.x + nx * (T.radius + .01); P.pos.z = best.z + nz * (T.radius + .01); const into = -(P.vel.x * nx + P.vel.z * nz); if (into > 0) { P.vel.x += nx * into; P.vel.z += nz * into; wall(nx, nz, into); } climb = h - P.pos.y; return true; } return false;
  }
  function mantle() { // fingers over the rim
    if (P.wallT <= 0 || !mag || P.vel.y > 5) return false; if (wish.x * P.wallX + wish.z * P.wallZ > -.2) return false; const x = P.pos.x - P.wallX * .95, z = P.pos.z - P.wallZ * .95; let top = G.ground.height(x, z); const h = G.physics.raycast(ro.set(x, P.pos.y + 2.4, z), DOWN, 2.4, solid); if (h && h.normal.y > .6) top = Math.max(top, h.point.y); const up = top - P.pos.y; if (up < .15 || up > T.mantle + .35) return false;
    P.vel.y = Math.sqrt(2 * T.gUp * (up + .3)); const s = Math.max(4, Math.min(7, hs())); P.vel.x = -P.wallX * s; P.vel.z = -P.wallZ * s; set('jump'); G.events.emit('player:climb', { pos: P.pos.clone() }); return true;
  }
  function move(dt) { const d = P.vel.length() * dt, k = Math.max(1, Math.ceil(d / .3)), s = dt / k; for (let i = 0; i < k; i++) { const y0 = P.pos.y; P.pos.x += P.vel.x * s; P.pos.z += P.vel.z * s; if (!P.grounded) { P.pos.y += P.vel.y * s; cliffs(y0); props(); if (P.vel.y <= 0 || P.pos.y < G.ground.height(P.pos.x, P.pos.z)) if (touchdown(y0)) return; } else { cliffs(y0); props(); if (!stay(s)) { const r = (k - 1 - i) * s; void r; } } } }
  // Follow the ground while it is there; fly when it falls away faster than she does.
  function stay(dt) {
    const f = floor(P.pos.y + T.step + .35), dy = f.y - P.pos.y, vy = P.slopeV || 0, m = f.prop?.mover || null; if (m !== mover) { mover = m; } P.onProp = !!f.prop; const fall = vy * dt - .5 * 30 * dt * dt;
    if (dy < Math.min(-.02, fall) - (hs() < 5 ? .5 : .16 + hs() * .004)) { P.vel.y = clamp(vy, -30, 16); if (mover) { G.physics.pointVelocity(mover, P.pos, mv); P.vel.add(mv); } leave(); coyote = T.coyote; airV = hs(); set('fall'); return false; }
    if (dy > .7 && !P.onProp) { P.visualOffset -= Math.min(1, dy); } else if (Math.abs(dy) > .12 + hs() * .02) P.visualOffset = clamp(P.visualOffset - dy, -.6, .6); P.pos.y = f.y; if (f.prop) n.copy(f.prop.normal); else G.ground.normal(P.pos.x, P.pos.z, n); P.groundNormal.lerp(n, .4).normalize(); return true;
  }
  function touchdown(y0) {
    const f = floor(Math.max(y0, P.pos.y) + T.step + .1); if (P.pos.y > f.y + .02) return false; const down = -P.vel.y; if (P.vel.y > 0 && P.pos.y > f.y - .4 && !(liftV > 0)) return false; P.pos.y = f.y; P.grounded = true; mover = f.prop?.mover || null; P.onProp = !!f.prop; if (f.prop) n.copy(f.prop.normal); else G.ground.normal(P.pos.x, P.pos.z, n); P.groundNormal.copy(n);
    // on a back that moves her speed counts from that back; without the stick she catches herself
    if (mover) { G.physics.pointVelocity(mover, P.pos, mv); P.vel.sub(mv); if (!mag) { P.vel.x *= .4; P.vel.z *= .4; } }
    // turn the fall into speed along the slope
    const vn = P.vel.dot(n); if (vn < 0) P.vel.addScaledVector(n, -vn); const flat = n.y > .97, hard = down > 22 && flat; P.slopeV = P.vel.y; P.vel.y = 0; if (hard) { P.vel.x *= .55; P.vel.z *= .55; landT = .3; set('land'); G.cam?.shake?.(clamp(down / 60, .2, .5), .3); } else { landT = 0; set(hs() > 1 ? (flat ? 'skate' : 'slide') : 'idle'); } if (down > 3) G.events.emit('player:land', { speed: down, pos: P.pos.clone(), prop: P.onProp, slope: 1 - n.y }); return true;
  }

  // ---- one slice --------------------------------------------------------------------------------------------------------
  function step(dt) {
    if (!G.game.level) return; P.stateTime += dt; touchT -= dt; P.invulnerable = touchT > 0; scrapeT -= dt; P.wallT = (P.wallT || 0) - dt; revT -= dt; if (P.state === 'still' || cine) { P.speed = hs(); return; } const I = G.input; stick(); const v0 = hs(), y0 = P.yaw;
    if (P.state === 'hurt' && P.stateTime > .55) set(P.grounded ? 'skate' : 'fall'); if (P.state === 'land' && P.stateTime > .3) set('skate'); if (P.grounded) coyote = T.coyote; else coyote -= dt;
    liftV = P.grounded && !P.onProp ? G.ground.rise(P.pos.x, P.pos.z) : 0; P.rising = liftV; if (liftV > 0) riseV = Math.max(liftV, riseV * .97); else riseV *= Math.exp(-7 * dt);
    // pressed while the ground still shoots up faster than she can leap: she crouches, keeps the press and goes with the best of it
    if (I.jump.buffer > 0 && liftV > 17) { pend = .6; I.jump.buffer = 0; } else if (pend > 0) pend -= dt; const held = pend > 0 && P.grounded && liftV <= 17;
    if (playing() && P.state !== 'hurt' && (I.jump.buffer > 0 || held) && (P.grounded || coyote > 0)) { I.jump.buffer = 0; pend = 0; liftV = 0; P.vel.y = T.jumpV + Math.max(0, Math.min(6, P.slopeV || 0)) + riseV * T.jumpRise; if (mover) { G.physics.pointVelocity(mover, P.pos, mv); P.vel.x += mv.x; P.vel.z += mv.z; } const boost = riseV; riseV = 0; leave(); coyote = 0; airV = hs(); set('jump'); G.events.emit('player:jump', { pos: P.pos.clone(), boost }); }
    // wedged between a pillar and a wall: a second of trying, and she climbs out with hands and heel
    if (playing() && mag && hs() < .9 && P.grounded && P.state !== 'hurt') { if ((stuckT += dt) > 1) { climbT = 4; stuckT = 0; P.vel.y = 7; leave(); set('jump'); G.events.emit('player:climb', { pos: P.pos.clone(), hard: true }); } } else stuckT = Math.max(0, stuckT - dt * 2); if (climbT > 0) { climbT -= dt; if (!P.grounded && P.wallT > 0) P.vel.y = Math.max(P.vel.y, 5.5); if (P.grounded && hs() > 3) climbT = 0; }
    if (P.grounded) skate(dt); else air(dt); edge(dt); P.speed = hs(); if (P.pos.y < -60) { P.teleport(G.game.checkpoint.pos, G.game.checkpoint.yaw); }
    const w = wrap(P.yaw - y0) / dt; P.turn += (w - P.turn) * Math.min(1, dt * 12); P.lean += (clamp(-P.turn * P.speed / T.lateral, -1, 1) - P.lean) * Math.min(1, dt * 9); if (P.grounded && !['hurt', 'land'].includes(P.state)) set(liftV > 1 ? 'rise' : P.speed < .6 ? 'idle' : P.groundNormal.y < .9 && P.slopeV < -1 ? 'slide' : Math.abs(P.lean) > .42 ? 'carve' : 'skate');
  }
  // The ground is going up: she digs in and stays on it. Jumping is always allowed, falling off by accident is not.
  function grip(dt) {
    const g = G.ground.top(P.pos.x, P.pos.z); if (liftV > .5 && g) { gripT = .3; gripS = g; } else gripT -= dt; if (gripT <= 0 || !gripS || g !== gripS) return; let sp = hs(); const k = Math.max(3.5, sp - 42 * dt) / (sp || 1); if (sp > 3.5) { P.vel.x *= k; P.vel.z *= k; sp *= k; }
    const nx = P.pos.x + P.vel.x * .16, nz = P.pos.z + P.vel.z * .16; if (G.ground.inside(gripS.poly, nx, nz) && G.ground.edgeDist(gripS.poly, nx, nz) > .5) return; const x = gripS.centre.x - P.pos.x, z = gripS.centre.z - P.pos.z, l = Math.hypot(x, z) || 1, out = -(P.vel.x * x + P.vel.z * z) / l; if (out > 0) { P.vel.x += x / l * out * 1.05; P.vel.z += z / l * out * 1.05; } if (G.ground.edgeDist(gripS.poly, P.pos.x, P.pos.z) < .55) { P.pos.x += x / l * 1.6 * dt; P.pos.z += z / l * 1.6 * dt; }
  }
  // The plain has no wall. Far out her line bends back by itself, a little more with every metre.
  function edge(dt) { const B = (G.game.level.bounds || 450) - 25, r = Math.hypot(P.pos.x, P.pos.z); if (r < B) return; const k = clamp((r - B) / 45, 0, 1), sp = hs(), out = (P.vel.x * P.pos.x + P.vel.z * P.pos.z) / r; if (sp > .5 && out > -sp * .4) { const home = Math.atan2(-P.pos.x, -P.pos.z), d = wrap(home - P.yaw), t = clamp(d, -1, 1) * k * 3.2 * dt, s = Math.sin(t), c = Math.cos(t), x = P.vel.x, z = P.vel.z; turnTo(P.yaw + t); P.vel.x = x * c + z * s; P.vel.z = -x * s + z * c; } if (r > B + 45 && out > 0) { P.vel.x -= P.pos.x / r * out; P.vel.z -= P.pos.z / r * out; } }
  function skate(dt) {
    grip(dt); let sp = hs(); const N = P.groundNormal; diff = mag ? wrap(Math.atan2(wish.x, wish.z) - P.yaw) : 0; const ad = Math.abs(diff);
    // on foot: she goes where you point, for pillar tops and corners
    if (mag && (sp < 3.4 ? ad > .5 : sp < T.walk + 1.3 && ad > 1.35)) { turnTo(P.yaw + clamp(diff, -11 * dt, 11 * dt)); sp = Math.min(sp + 14 * dt * mag, T.walk) * (ad > 1.8 ? .9 : 1); P.vel.x = P.facing.x * sp; P.vel.z = P.facing.z * sp; P.brake = 0; }
    else {
      const backward = mag && ad > 2.1 && sp > 3; P.brake += ((backward ? 1 : 0) - P.brake) * Math.min(1, dt * 14); let L = 0;
      if (backward) { sp = Math.max(0, sp - T.brake * dt); if (sp < 3.2) turnTo(P.yaw + diff); }
      else if (mag) { L = clamp(ad / 1.72, 0, 1) * mag; const rate = Math.min(T.turnLow, L * T.lateral / Math.max(sp, 1)); turnTo(P.yaw + clamp(diff, -rate * dt, rate * dt)); if (ad < rate * dt * 1.5) L = 0; }
      if (mag && G.ground.shapes.length) { const q = G.ground.shapes[G.ground.shapes.length - 1]; if (q.kind === 'loose' && sp > 9 && G.ground.inside(q.poly, P.pos.x, P.pos.z)) sp = Math.max(9, sp - 16 * dt); }   // loose salt is heavy going
      const used = Math.min(1, Math.abs(P.turn) * sp / T.lateral), eq = T.cruise + T.carve * sm(used / .55) - T.overlean * sm((used - .74) / .26), slopeA = -22 * (N.x * P.facing.x + N.z * P.facing.z) * -1; if (!backward) { if (mag) { if (sp < eq) sp = Math.min(eq, sp + T.push * (1 - .55 * sp / T.carve / 3) * mag * dt); else sp -= Math.min(sp - eq, ((sp - eq) * T.drag * (N.y < .96 ? .25 : 1) + .4) * dt); } else { restT += dt; sp = Math.max(0, sp - (T.glide + sp * .06 + (G.line.hold ? 3 : 1.6 * clamp((restT - 1) / 1.5, 0, 1)) * (N.y > .97 ? 1 : 0)) * (sp < 2 ? 5 : 1) * dt); } if (mag) restT = 0; }
      sp = clamp(sp + slopeA * dt * (sp < 6 && mag && slopeA < 0 ? .35 : 1), 0, T.maxSpeed); if (sp < 3.2 && mag && !backward) sp = Math.max(sp, 3.2 * mag);   // she can always walk out of anything
      const va = sp > .5 && hs() > 1.5 ? Math.atan2(P.vel.x, P.vel.z) : P.yaw, s = va + wrap(P.yaw - va) * Math.min(1, dt * 16); P.vel.x = Math.sin(s) * sp; P.vel.z = Math.cos(s) * sp;
      strokeT -= dt * clamp(sp / 9, .55, 1.4); if (strokeT <= 0 && mag && !backward && sp > 1) { strokeT = .52; side = used > .4 ? -Math.sign(P.turn) : -side; G.events.emit('player:push', { side, pos: P.pos.clone(), speed: sp, carve: used }); }
    }
    const h0 = P.pos.y - liftV * dt, r = liftV * dt; if (r) P.pos.y += r; move(dt); if (P.grounded) { const vy = (P.pos.y - h0 - r) / dt; P.slopeV = lerp(P.slopeV || 0, clamp(vy, -30, 22), .5); P.vel.y = 0; P.slope = N.y; if (playing() && P.wallT > 0 && climb > .3 && climb < T.mantle && mag && wish.x * P.wallX + wish.z * P.wallZ < -.3) { P.vel.y = Math.sqrt(2 * T.gUp * (climb + .3)); P.vel.x = -P.wallX * 4.5; P.vel.z = -P.wallZ * 4.5; leave(); set('jump'); G.events.emit('player:climb', { pos: P.pos.clone() }); } }
  }
  function air(dt) {
    const sp = hs(); if (mag && P.state !== 'hurt') { diff = wrap(Math.atan2(wish.x, wish.z) - P.yaw); turnTo(P.yaw + clamp(diff, -3.2 * dt, 3.2 * dt)); P.vel.x += wish.x * T.airPush * dt; P.vel.z += wish.z * T.airPush * dt; const s = hs(), lim = Math.max(sp, 7); if (s > lim) { P.vel.x *= lim / s; P.vel.z *= lim / s; } if (sp > 2) { const va = Math.atan2(P.vel.x, P.vel.z), t = clamp(wrap(Math.atan2(wish.x, wish.z) - va), -T.airTurn * dt, T.airTurn * dt), s2 = hs(); P.vel.x = Math.sin(va + t) * s2; P.vel.z = Math.cos(va + t) * s2; } }
    P.vel.y = Math.max(-T.maxFall, P.vel.y - (P.vel.y > 0 ? T.gUp : T.gDown) * dt); move(dt); if (P.grounded) return; if (mantle()) return; if (P.state === 'jump' && P.vel.y < 0) set('fall'); if (['skate', 'carve', 'idle', 'rise', 'slide', 'land'].includes(P.state)) set('fall');
  }
  return P;
}
