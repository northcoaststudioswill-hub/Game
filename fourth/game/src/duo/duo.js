// Two bodies and one rubber arm. HOLD plants your feet, your partner whips round you; let go and they fly, and the arm takes you along. Owned by Juno.
import * as THREE from 'three';
import { TUNE as T, METRICS } from './metrics.js';
import { createAim } from './aim.js';
import { createBaron } from '../folk/baron.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)), lerp = (a, b, t) => a + (b - a) * t, DOWN = V(0, -1, 0), NP = 18;
export default function create(G) {
  const mk = i => ({ i, pos: V(), vel: V(), facing: V(0, 0, -1), yaw: Math.PI, state: 'idle', stateTime: 0, grounded: true, planted: false, partner: null, speed: 0, charge: 0, held: null, flying: false, normal: V(0, 1, 0), safe: V(), wish: V(), mag: 0, coyote: 0, stun: 0, since: 9, ghost: 0, bounceT: 0, wall: V(), wallT: 0, mover: null, tall: T.tall[i] });
  const a = mk(0), b = mk(1); a.partner = b; b.partner = a; const both = [a, b], d = V(), t0 = V(), t1 = V(), ro = V(), mv = V(), contacts = [];
  const S = { on: false, hub: null, fly: null, th: 0, dir: 1, v: 0, r: 0, y: 0, c: 0, lift: 0, over: 0, rel: 0, bumps: 0, aim: null, t: 0 };
  let clear = 0, clearT = 0, wind = 0, tugT = 0, caught = 0, air = 0, chain = 0, chainT = 0, lastBy = -1, slow = 0, over = 0, heat = 0, far = false, yank = null, stuck = 0, below = 0, apart = 0, cine = false, sailing = false; const head = V(0, 0, -1), ev = (n, o) => G.events.emit(n, o), stats = () => G.game.stats;
  const set = (q, s) => { if (q.state !== s) { q.state = s; q.stateTime = 0; } }, noTrig = m => m.userData.trigger || m.userData.ghost;

  const D = {
    a, b, both, mid: V(), swing: S, get heat() { return heat; }, get sailing() { return sailing; }, heading: head, arm: { points: Array.from({ length: NP }, () => V()), length: 2, tension: 0, load: 0 }, metrics: METRICS,
    setCine(v) { cine = !!v; if (v) { stop(); for (const q of both) { q.vel.set(0, 0, 0); q.planted = false; set(q, 'cine'); } } else for (const q of both) set(q, 'idle'); },
    grab(i, by) { const q = both[i]; if (q.held || q.planted) return false; if (S.on && S.fly === q) return false; q.held = by || true; q.vel.set(0, 0, 0); set(q, 'held'); return true; },
    free(i) { const q = both[i]; if (!q.held) return; q.held = null; q.vel.set(0, 7, 0); q.grounded = false; set(q, 'fly'); q.since = 0; },
    // knock somebody about (never a planted one)
    push(i, v) { const q = both[i]; if (q.planted || q.held) return false; if (S.on && S.fly === q) return false; q.vel.add(v); if (v.y > 1) lift(q); return true; },
    launch(i, v) { const q = both[i]; if (S.on && S.fly === q) stop(); q.planted = false; q.vel.copy(v); lift(q); set(q, 'fly'); q.since = 0; },
    teleport(p, yaw = Math.PI) { stop(); chain = chainT = caught = air = 0; lastBy = -1; heat = 0; yank = null; for (const q of both) { q.pos.copy(p); q.pos.x += q.i ? 1 : -1; q.vel.set(0, 0, 0); q.yaw = yaw; q.facing.set(Math.sin(yaw), 0, Math.cos(yaw)); q.held = null; q.planted = false; q.stun = q.ghost = 0; q.since = 9; q.grounded = true; const h = floor(q, 1.2, 3); if (h) q.pos.y = h.point.y; q.safe.copy(q.pos); set(q, 'idle'); } head.set(Math.sin(yaw), 0, Math.cos(yaw)); far = false; after(0); },
    calm(i, s = .1) { both[i].shot = Math.max(both[i].shot || 0, s); },   // for things you both take hold of: do not whip this one yet
    carry() { for (const q of both) if (q.mover?.moved && q.grounded) { q.pos.applyMatrix4(q.mover.delta); } },
    levelStart(l) { cine = false; stop(); G.baron.levelStart(l); }, combo: 0, step, frame(dt, real) { if (slow > 0) { slow -= real; if (G.game.state === 'playing') G.time.scale = slow > 0 ? .4 : 1; } arm(); target(); aim(S, real || 1 / 60); G.baron.frame(); },
  };
  function stop() { S.on = false; S.hub = S.fly = null; S.rel = 0; S.lift = 0; S.bumps = 0; S.keep = null; tugT = 0; S.dry = S.dryTo = 0; }
  function lift(q) { q.grounded = false; q.mover = null; q.coyote = 0; }
  function floor(q, up, down) { return G.physics.raycast(ro.set(q.pos.x, q.pos.y + up, q.pos.z), DOWN, up + down, noTrig); }
  // feet are wide: the edge of a step under the toes counts as ground, so nobody hangs on a kerb
  function under(q, up, down) { const h = floor(q, up, down); let x = q.wish.x, z = q.wish.z, l = Math.hypot(x, z); if (l < .1) { x = q.vel.x; z = q.vel.z; l = Math.hypot(x, z); } if (l < .1) return h; const k = T.radius * .95 / l, g = G.physics.raycast(ro.set(q.pos.x + x * k, q.pos.y + up, q.pos.z + z * k), DOWN, up + down, noTrig); return g && g.normal.y > .75 && (!h || g.point.y > h.point.y + .02) ? g : h; }
  const stickOf = q => { const I = G.input.p[q.i]; if (I.world) q.wish.set(I.world.x || 0, 0, I.world.z || 0); else { const y = G.cam?.yaw ?? Math.PI, s = Math.sin(y), c = Math.cos(y); q.wish.set(s * I.move.y - c * I.move.x, 0, c * I.move.y + s * I.move.x); } q.mag = Math.min(1, q.wish.length()); if (q.mag < .12) { q.mag = 0; q.wish.set(0, 0, 0); } return I; };
  const face = (q, x, z, k) => { if (x * x + z * z < .04) return; q.yaw = wrap(q.yaw + wrap(Math.atan2(x, z) - q.yaw) * k); q.facing.set(Math.sin(q.yaw), 0, Math.cos(q.yaw)); };

  // THE MISTRAL: one way for about 35 seconds, a lull, then the other way. Gusts swell for a second before they push, so both can see them coming. Only who is in the air is carried.
  let wT = 0; const gale = V(); function blow(dt) {
    const W = G.day?.wind, k = G.day?.kind; if (!W) return; if (k !== 'wind') { gale.set(0, 0, 0); return; } wT += dt; const c = wT % 76, side = c < 38 ? 1 : -1, u = c % 38, on = clamp(u / 3) * clamp((38 - u) / 3), g = clamp(Math.sin(wT * .9) * 1.6 + Math.sin(wT * .37) * .5 - .5); G.day.gust = g * on; if (G.game.level) G.game.level.gust = G.day.gust; W.set(side * 8.5, 0, Math.sin(wT * .11) * 3.5).multiplyScalar(on * (.65 + .6 * g)); gale.copy(W);
    for (const q of both) { if (q.grounded || q.planted || q.held || q.ghost > 0 || (S.on && S.fly === q)) continue; const a1 = sailing ? .62 : .35, l = gale.length(); if (l < .3) continue; const al = (q.vel.x * gale.x + q.vel.z * gale.z) / l; if (al < l + 1) { q.vel.x += gale.x * a1 * dt; q.vel.z += gale.z * a1 * dt; } }
  }
  // AFTER THE RAIN: level.puddles = [{pos, r}] or userData.wet on the floor. No grip, long slides; planting still nails you down
  function wetAt(q, f) { if (f?.mesh?.userData.wet) return true; if (G.day?.kind === 'rain' && G.art.puddle && (f?.normal?.y ?? 1) > .95 && G.art.puddle(q.pos.x, q.pos.z, q.pos.y)) return true; const P = G.game.level?.puddles; if (P) for (const p of P) { const x = q.pos.x - p.pos.x, z = q.pos.z - p.pos.z; if (x * x + z * z < p.r * p.r && Math.abs(q.pos.y - p.pos.y) < 1.2) return true; } return false; }
  function step(dt) {
    blow(dt); G.baron.tick(dt);
    const play = G.game.state === 'playing' && !cine; let L;
    for (const q of both) { q.stateTime += dt; q.since += dt; q.stun -= dt; q.wallT -= dt; q.bounceT -= dt; q.coyote -= dt; if (q.ghost > 0) q.ghost -= dt; if (play) stickOf(q); else { q.wish.set(0, 0, 0); q.mag = 0; } }
    // whatever holds one of them and forgets to let go: the rubber pulls them out
    for (const q of both) { q.heldT = q.held ? (q.heldT || 0) + dt : 0; if (q.heldT > (typeof q.held === 'object' ? 12 : 6)) { q.heldT = 0; ev('held:slip', { i: q.i }); D.free(q.i); } }
    if (cine) { after(dt); return; }
    d.copy(b.pos).sub(a.pos); L = d.length();
    // where are they going together? Used when nobody aims
    t0.copy(a.wish).add(b.wish); if (t0.lengthSq() > .1) { t0.normalize(); if (t0.dot(head) < -.9) { head.x += t0.z * .3; head.z -= t0.x * .3; } head.lerp(t0, Math.min(1, dt * 8)).setY(0).normalize(); }

    // ---- feet: who is nailed down?
    for (const q of both) {
      const btn = G.input.p[q.i].hold.down; if (!btn) q.spent = false; const auto = G.save.data.settings.auto?.[q.i]; if (auto && ((S.on && S.hub === q && S.c > .97) || heat > .85) && !q.spent) q.spent = true; if (btn && !q.spent && ((S.on && S.hub === q && S.over > 6) || (heat >= 1 && (tugT += dt) > 3.5))) { q.spent = true; tugT = 0; }
      const want = play && btn && !q.spent && !q.held && !(q.ghost > 0);
      if (want && !q.planted && q.grounded && !(S.on && S.fly === q)) { q.planted = true; q.vel.set(0, 0, 0); set(q, 'planted'); if (yank?.hub === q) yank = null; ev('plant', { i: q.i, pos: q.pos.clone() }); G.input.rumble(q.i, .35, .07); }
      else if (!want && q.planted) letGo(q);
    }
    D.joy(dt);
    // ---- both hold: tug of war
    if (a.planted && b.planted) { if (heat === 0) { ev('tug', { pos: D.mid.clone() }); stats().tugs = (stats().tugs || 0) + 1; } heat = Math.min(1, heat + dt / T.tug); for (const q of both) set(q, 'tug'); if (S.on) stop(); } else if (heat && !a.planted && !b.planted) heat = 0;
    // ---- one holds: the other is whipped round
    const hub = a.planted ? a : b.planted ? b : null, fly = hub?.partner; if (hub && !fly.planted) { heat = 0; if (hub.state === 'tug') set(hub, 'planted'); if (!S.on && !fly.held && fly.ghost <= 0 && !(fly.shot > 0 && !(L > 6.5 && t0.copy(fly.pos).sub(hub.pos).dot(fly.vel) > 0))) begin(hub, fly); }
    for (const q of both) q.shot = Math.max(0, (q.shot || 0) - dt);
    rethrow(dt); if (S.on) swing(dt);
    // ---- nobody holds: the arm between two free people
    if (!a.planted && !b.planted) free(dt, L); else { stuck = 0; sailing = false; }
    if (yank && !yank.hub.planted && !yank.hub.held) { yank.t += dt; if (yank.fly.pos.distanceTo(yank.hub.pos) > T.yank || yank.t > .5) { const q = yank.hub; q.vel.copy(yank.v); lift(q); set(q, 'fly'); q.since = 0; ev('snap', { i: q.i, pos: q.pos.clone() }); yank = null; } } else if (yank) yank = null;
    for (const q of both) if (!(S.on && S.fly === q)) { body(q, dt, L); freeze(q, dt); }
    if (a.grounded || b.grounded || S.on) { if (reelT <= 0) reeled = false; } reelT -= dt; if (play) meet(); after(dt);
  }

  function begin(hub, fly) {
    const x = fly.pos.x - hub.pos.x, z = fly.pos.z - hub.pos.z; S.on = true; S.hub = hub; S.fly = fly; S.r = Math.max(.9, Math.hypot(x, z)); S.th = Math.atan2(x, z); S.y = fly.pos.y - hub.pos.y; S.rel = S.lift = S.over = S.bumps = S.t = 0; S.wall = 0;
    const tx = Math.cos(S.th), tz = -Math.sin(S.th), vt = fly.vel.x * tx + fly.vel.z * tz, aim = hub.mag ? hub.wish : fly.mag ? fly.wish : head; S.dir = Math.abs(vt) > 1.5 ? Math.sign(vt) : Math.sign(aim.x * tx + aim.z * tz) || 1; S.v = clamp(Math.max(Math.abs(vt), fly.vel.length() * .8), 5, 28); S.c = clamp((S.v - T.v0) / T.v1, 0, .55); lift(fly); set(fly, 'swung'); fly.stun = 0; fly.climbs = 0; ev('swing', { i: fly.i, by: hub.i, speed: S.v });
  }
  // The hammer throw. The planter's stick says where to; the flyer's stick only leans on it.
  const last = V(); let lastT = 9, lastBy2 = null; function aimOf(out) { const { hub, fly } = S; if (S.rel > 0 && S.keep) return out.copy(S.keep); out.set(0, 0, 0); if (hub.mag) out.copy(hub.wish).normalize().multiplyScalar(1.6); // the aim stays when the thumb has left the stick: a moment for two people, the whole swing for one alone. The mate steers in circles and has no say in where a person throws
      const bot = G.input.mate === fly.i, keepLast = lastBy2 === hub && lastT < (bot || G.input.p[hub.i].kind === 'touch' ? 2.5 : .45); if (!hub.mag && keepLast) out.copy(last); else if (fly.mag && !bot) out.addScaledVector(fly.wish, hub.mag ? .5 : 1); if (out.lengthSq() < .05) out.copy(head); else if (hub.mag) { last.copy(out); lastT = 0; lastBy2 = hub; } out.setY(0).normalize(); if (S.dry) { const c = Math.cos(S.dry), n = Math.sin(S.dry), x = out.x; out.x = x * c + out.z * n; out.z = -x * n + out.z * c; } return out; }
  function swing(dt) {
    const { hub, fly } = S; S.t += dt; lastT += dt; aimOf(t0); S.c = Math.min(1, S.c + dt / T.wind); if (S.c >= 1) S.over += dt; S.v += ((T.v0 + T.v1 * S.c) * (1 - .14 * Math.min(1, D.arm.load || 0)) - S.v) * (1 - Math.exp(-3 * dt)); S.r += (T.r0 + (T.r1 + 1.2 * Math.min(1, D.arm.load || 0)) * S.c - S.r) * (1 - Math.exp(-4.5 * dt)); S.wall -= dt;
    const w = S.dir * S.v / Math.max(S.r, 1.6); S.th += w * dt; const wob = S.over > 1 ? Math.sin(S.over * 5) * Math.min(1.1, (S.over - 1) * .7) : 0, yT = .35 + T.rise * S.c + S.lift + wob; S.y += (yT - S.y) * (1 - Math.exp(-5 * dt));
    t1.copy(fly.pos); fly.pos.set(hub.pos.x + Math.sin(S.th) * S.r, hub.pos.y + S.y, hub.pos.z + Math.cos(S.th) * S.r); fly.vel.copy(fly.pos).sub(t1).divideScalar(dt); const sp = fly.vel.length(); if (sp > 34) fly.vel.multiplyScalar(34 / sp);
    const c = G.physics.capsule(fly.pos, T.radius, fly.tall); if (c) { fly.pos.add(c.push); if (Math.abs(c.normal.y) < .6 && S.wall <= 0) { S.dir *= -1; S.wall = .16; S.bumps++; S.lift = Math.min(7, S.lift + .7); S.v *= .85; S.r = Math.max(1.4, S.r * .82); S.c *= .9; ev('bounce', { pos: fly.pos.clone(), i: fly.i, wall: true }); } else if (c.normal.y > .6) S.y = fly.pos.y - hub.pos.y; S.th = Math.atan2(fly.pos.x - hub.pos.x, fly.pos.z - hub.pos.z); }
    const tx = Math.cos(S.th) * S.dir, tz = -Math.sin(S.th) * S.dir; face(fly, tx, tz, 1 - Math.exp(-14 * dt)); face(hub, fly.pos.x - hub.pos.x, fly.pos.z - hub.pos.z, 1 - Math.exp(-14 * dt)); fly.charge = hub.charge = S.c;
    // the one who is whipped digs in too: down, and it becomes a tug of war
    if (G.input.p[fly.i].hold.down && !fly.spent && G.game.state === 'playing' && S.t > .15) { stop(); fly.vel.set(tx * S.v * .25, -11, tz * S.v * .25); set(fly, 'fly'); fly.shot = 1; return; }
    if (S.rel > 0) { S.rel -= dt; aimOf(t0); const de = wrap(Math.atan2(t0.x, t0.z) - Math.atan2(tx, tz)); if (Math.abs(de) < .5 || S.rel <= 0 || Math.sign(de) !== S.dirT) thrown(de, tx, tz); }
  }
  // Where would a throw end if you let go now? For a mark on the ground: swing.target (where the flyer comes down), swing.dir2 (unit), swing.ripe
  const FAR = [[0, 6], [.25, 8.5], [.5, 13], [.75, 18], [1, 25]]; S.target = V(); S.drift = V(); S.dir2 = V(0, 0, -1); S.ripe = false; let tick = 0;
  // The Baron bows? Then a throw that goes nearly at him goes at him. And nobody means the open sea: if the throw would end in it and there is a boat, a pier or a quay up to 45 degrees beside it, the aim leans over to that
  const OFF = [0, .2, -.2, .4, -.4, .6, -.6, .8, -.8]; function dryAim(m) { const H = G.baron.hunt; if (H) { S.dryTo = 0; const d0 = S.dry; S.dry = 0; aimOf(t0); S.dry = d0; const x = H.x - S.hub.pos.x, z = H.z - S.hub.pos.z, l = Math.hypot(x, z), o = wrap(Math.atan2(x, z) - Math.atan2(t0.x, t0.z)); if (l < m * 1.35 + 3 && Math.abs(o) < .5) { S.dryTo = o; return; } } const sea = G.game.level?.sea; if (typeof sea !== 'number') { S.dryTo = 0; return; } const d0 = S.dry; S.dry = 0; const base = aimOf(t0).clone(); S.dry = d0; for (const o of OFF) { const c = Math.cos(o), n = Math.sin(o), x = S.hub.pos.x + (base.x * c + base.z * n) * m, z = S.hub.pos.z + (-base.x * n + base.z * c) * m, h = G.physics.raycast(ro.set(x, S.hub.pos.y + 24, z), DOWN, 24 + S.hub.pos.y - sea, noTrig); if (h && h.point.y > sea + .2) { S.dryTo = o; return; } } S.dryTo = 0; }
  function target() { if (!S.on) { S.ripe = false; tick = 0; S.dry = S.dryTo = 0; return; } if (tick % 9 === 1) dryAim(reach(S.c)); S.dry += ((S.dryTo || 0) - S.dry) * .16; S.ripe = S.c > .93 && S.over < .34; aimOf(t0); if (tick === 0) S.dir2.copy(t0); else S.dir2.lerp(t0, .25).normalize(); const m = reach(S.c); if (tick++ % 3) return; S.target.copy(S.hub.pos).addScaledVector(S.dir2, m); S.drift.copy(gale).multiplyScalar(4.2 * S.c * S.c); S.target.add(S.drift); const h = G.physics.raycast(ro.set(S.target.x, S.hub.pos.y + 3 + S.c * 9, S.target.z), DOWN, 60, noTrig), sea = G.game.level?.sea; S.target.y = h ? h.point.y : typeof sea === 'number' ? sea : S.hub.pos.y; }
  function letGo(q) {
    if (heat > 0 && q.partner.planted) { // first to let go is fired past the other
      const o = q.partner, k = heat; d.copy(o.pos).sub(q.pos).setY(0).normalize(); const v = T.shot0 + T.shot1 * k; q.planted = false; q.vel.set(d.x * v * .84, v * .5 + 2 + Math.max(0, o.pos.y - q.pos.y) * 1.2, d.z * v * .84); lift(q); set(q, 'fly'); q.since = 0; q.shot = .8; far = true; heat = 0; link('slingshot'); ev('release', { i: q.i, by: q.i, speed: v, tug: true }); ev('fly', { i: q.i }); ev('snap', { i: q.i, pos: q.pos.clone() }); G.hitstop(.04); G.cam?.shake?.(.25); for (const p of both) G.input.rumble(p.i, .9, .15); return;
    }
    if (S.on && S.hub === q) { if (S.rel <= 0) S.sweet = S.c > .93 && S.over < .34; // patience: a moment late or early still goes where the stick says
      if (S.rel <= 0) { const tx = Math.cos(S.th) * S.dir, tz = -Math.sin(S.th) * S.dir; aimOf(t0); const de = wrap(Math.atan2(t0.x, t0.z) - Math.atan2(tx, tz)); S.dirT = Math.sign(de) || 1; const turning = Math.sign(S.dir) === S.dirT, need = Math.abs(de) - .4; if (turning && need > 0) { S.keep = t0.clone(); S.rel = Math.min(T.wait, need / (S.v / S.r)); return; } thrown(de, tx, tz); }
      return;
    }
    q.planted = false; set(q, 'idle');
  }
  function reach(c) { let i = 1; while (i < 4 && FAR[i][0] < c) i++; const p = FAR[i - 1], n = FAR[i]; return p[1] + (n[1] - p[1]) * (c - p[0]) / (n[0] - p[0]); }
  function thrown(de, tx, tz) {
    const { hub, fly } = S, c = S.c, wild = S.over > 1.3 ? (Math.sin(S.over * 9) * .5) : 0, goal = reach(c), gx = hub.pos.x + t0.x * goal - fly.pos.x, gz = hub.pos.z + t0.z * goal - fly.pos.z, base = Math.atan2(tx, tz), dg = wrap(Math.atan2(gx, gz) - base), an = base + clamp(Math.abs(wrap(dg - de)) < 1 ? dg : de, -T.bend, T.bend) + wild, el = T.el0 + T.el1 * c, v = lerp(T.t0, T.t1, clamp((S.v / (1 - .14 * Math.min(1, D.arm.load || 0)) - T.v0) / T.v1)); stop(); hub.planted = false; set(hub, 'idle');
    fly.vel.set(Math.sin(an) * Math.cos(el) * v, Math.sin(el) * v + 1.5, Math.cos(an) * Math.cos(el) * v); lift(fly); set(fly, 'fly'); fly.since = 0; far = false; yank = { hub, fly, t: 0, v: fly.vel.clone().multiplyScalar(.97) }; head.set(Math.sin(an), 0, Math.cos(an)); stats().throws++; D.lastThrow = { from: fly.pos.clone(), v, c, an, de, by: hub.i };
    const perfect = S.sweet; S.sweet = false; if (perfect) { fly.vel.multiplyScalar(1.09); yank.v.multiplyScalar(1.09); slow = .22; stats().perfect = (stats().perfect || 0) + 1; ev('perfect', { i: fly.i, by: hub.i, pos: fly.pos.clone() }); G.cam?.shake?.(.35); for (const p of both) G.input.rumble(p.i, 1, .25); } link(lastBy === hub.partner.i ? 'leapfrog' : 'throw'); lastBy = hub.i;
    ev('release', { i: fly.i, by: hub.i, speed: v, charge: c, perfect }); ev('fly', { i: fly.i, speed: v }); G.hitstop(.03 + .03 * c); G.cam?.shake?.(.1 + .2 * c); G.input.rumble(fly.i, .5 + .5 * c, .18); G.input.rumble(hub.i, .3 + .3 * c, .1);
  }
  function free(dt, L) {
    d.copy(b.pos).sub(a.pos); const n = t1.copy(d).divideScalar(L || 1), over = L - T.rest, air = !a.grounded && !b.grounded;
    if (over > 0 && reelT <= 0) for (const q of both) { if (q.held || q.ghost > 0) continue; const s = q === a ? 1 : -1; if (!q.grounded) q.vel.addScaledVector(n, s * Math.min(50, over * T.pull) * dt); }
    if (L > T.hard) { const f = L - T.hard, rel = (b.vel.x - a.vel.x) * n.x + (b.vel.y - a.vel.y) * n.y + (b.vel.z - a.vel.z) * n.z; for (const q of both) { if (q.held || q.ghost > 0) continue; const s = q === a ? 1 : -1; if (rel > 0) q.vel.addScaledVector(n, s * rel * .5); q.pos.addScaledVector(n, s * Math.min(f * .5, 12 * dt)); } }
    // arms wide: two in the air who hold nothing come down slowly together
    const hold = q => G.input.p[q.i].hold.down; const was = sailing; sailing = air && reelT <= 0 && !hold(a) && !hold(b) && a.vel.y < 1 && b.vel.y < 1 && a.since > .35 && b.since > .3 && !a.held && !b.held && a.ghost <= 0 && b.ghost <= 0;
    if (sailing) { // high above everything the air carries: off the terrace and over the whole town
      if ((clearT -= dt) <= 0) { clearT = .12; ro.copy(D.mid); const h = G.physics.raycast(ro, DOWN, 40, noTrig), sea = G.game.level?.sea, g = h ? h.distance : typeof sea === 'number' ? D.mid.y - sea : 40; clear = clamp((g - 11) / 6); } wind += (clear - wind) * Math.min(1, dt * 1.5); const sink = lerp(T.sail, T.soar, Math.max(wind, Math.min(.8, gale.length() * .1))), glide = lerp(T.glide, T.soarGlide, wind); D.soar = wind;
      if (wind > .05 && (a.mag || b.mag)) { t0.copy(a.wish).add(b.wish); if (t0.lengthSq() > .1) { t0.normalize(); for (const q of both) { q.vel.x += t0.x * 16 * wind * dt; q.vel.z += t0.z * 16 * wind * dt; } } }
      if (!was) ev('sail', { pos: D.mid.clone() }); for (const q of both) { q.vel.y += (-sink - q.vel.y) * Math.min(1, dt * 3.2); { const h = Math.hypot(q.vel.x, q.vel.z), k = h > glide ? Math.max(glide, h - (h - glide) * 1.6 * dt) / h : 1; q.vel.x *= k; q.vel.z *= k; } set(q, 'sail'); const s = q === a ? -1 : 1; if (L < 5) { const x = L > .3 ? n.x : 1, z = L > .3 ? n.z : 0; q.vel.x += x * s * 9 * dt; q.vel.z += z * s * 9 * dt; } } }
    // one stands on the roof, the other below: one up, both up. Only who walks away on purpose stays down
    { const hi = a.pos.y > b.pos.y ? a : b, lo = hi.partner, dy = hi.pos.y - lo.pos.y, to = lo.mag ? (lo.wish.x * (hi.pos.x - lo.pos.x) + lo.wish.z * (hi.pos.z - lo.pos.z)) / (lo.mag * Math.max(.5, Math.hypot(hi.pos.x - lo.pos.x, hi.pos.z - lo.pos.z))) : 0; if (hi.grounded && dy > 1.6 && !lo.held && !(lo.ghost > 0) && !hi.mover && (lo.grounded || lo.wallT > 0 || lo.vel.y < 0 || lo.stateTime > .8) && to > -.25) below += dt * (lo.wallT > 0 || to > .3 ? 2 : 1); else below = Math.max(0, below - dt * .7); if (below > .55 && L > 1.5) { below = 0; fetch(lo, hi.pos, clamp(.5 + dy * .035, .55, 1)); ev('snap', { i: lo.i, pos: lo.pos.clone(), up: true }); } }
    // one of them hangs behind a corner: after a second the rubber wins and fetches them
    if (L > T.hard - 1.6 && !air && (a.wallT > 0 || b.wallT > 0 || !a.mag || !b.mag || Math.abs(d.y) > 2)) stuck += dt; else stuck = Math.max(0, stuck - dt * 2);
    if (stuck > 1 || L > 22) { const slow = a.held ? b : b.held ? a : L > 22 && a.grounded !== b.grounded ? (a.grounded ? b : a) : a.mag !== b.mag ? (a.mag < b.mag ? a : b) : a.pos.y < b.pos.y ? a : b; if (!slow.held) { fetch(slow, slow.partner.pos); ev('snap', { i: slow.i, pos: slow.pos.clone() }); } stuck = 0; }
  }
  // a clean arc that nothing blocks, to a place where somebody can stand
  // the nearest dry place from here: the sea puts you ashore where you fell in, not where you came from
  function shore(q, low) { const out = V(); for (let R = 3; R < 46; R += 3.5) { let best = null, by = 1e9; for (let i = 0; i < 14; i++) { const an = i / 14 * 6.283, x = q.pos.x + Math.sin(an) * R, z = q.pos.z + Math.cos(an) * R, h = G.physics.raycast(ro.set(x, low + 40, z), DOWN, 40, noTrig); if (h && !h.mover && h.normal.y > .85 && h.point.y > low + .4 && h.point.y < by) { by = h.point.y; best = h.point; } } if (best) return out.copy(best); } return null; }
  function fetch(q, to, time = .95) { q.vel.set((to.x - q.pos.x) / time, (to.y + .6 - q.pos.y) / time + .5 * T.g * time, (to.z - q.pos.z) / time); q.ghost = time * .92; q.planted = false; if (S.on && (S.fly === q || S.hub === q)) stop(); lift(q); set(q, 'fly'); q.since = 0; yank = null; }

  function body(q, dt, L) {
    if (q.held) { q.vel.set(0, 0, 0); return; } const I = G.input.p[q.i], p = q.partner; if (q.planted) { const f = floor(q, .9, .9); if (f) { q.pos.y = f.point.y; q.mover = f.mover; } return; }
    if (q.grounded) {
      let tx = q.wish.x * T.run, tz = q.wish.z * T.run, acc = q.mag ? T.accel : T.friction; const fast = Math.hypot(q.vel.x, q.vel.z); if (q.stun > 0) { tx *= .3; tz *= .3; acc = 16; } else if (fast > T.run + 1) acc = 24; if (q.wet) { acc *= q.mag ? .28 : .1; tx *= 1.7; tz *= 1.7; }
      if (!p.planted && L > T.rest) { const k = clamp((L - T.rest) / 1.6), nx = (p.pos.x - q.pos.x) / L, nz = (p.pos.z - q.pos.z) / L; if (!q.mag) { const s = Math.max(Math.hypot(p.vel.x, p.vel.z) * 1.05, (L - T.rest) * 2.5) * k; tx = nx * s; tz = nz * s; acc = 60; } else { const out = -(tx * nx + tz * nz); if (out > 0) { const g = out * clamp((L - T.rest) / (T.hard - T.rest - .4)) * (p.mag ? 1 : .25); tx += nx * g; tz += nz * g; } } }
      const x = tx - q.vel.x, z = tz - q.vel.z, l = Math.hypot(x, z), m = acc * dt; if (l > m) { q.vel.x += x / l * m; q.vel.z += z / l * m; } else { q.vel.x = tx; q.vel.z = tz; } q.vel.y = 0;
      if (I.hop.buffer > 0 && q.stun <= 0 && G.game.state === 'playing') hop(q);
    } else {
      if (I.hop.buffer > 0) { if (q.coyote > 0) hop(q); else if (!reeled && L > T.near && q.since > .12 && !(q.ghost > 0) && !p.held && G.game.state === 'playing') reel(q); } const h = Math.hypot(q.vel.x, q.vel.z); if (q.mag && !(q.ghost > 0)) { q.vel.x += q.wish.x * T.airSteer * dt; q.vel.z += q.wish.z * T.airSteer * dt; const n = Math.hypot(q.vel.x, q.vel.z), lim = Math.max(h, 9 + (sailing ? wind * 5 : 0)); if (n > lim) { q.vel.x *= lim / n; q.vel.z *= lim / n; } }
      q.noDive = (q.noDive || 0) - dt; const dive = I.hold.down && caught <= 0 && !(q.noDive > 0) && q.since > .25 && !(q.ghost > 0); if (!sailing) wind *= .97; if (!sailing) q.vel.y -= T.g * (dive ? T.dive : 1) * dt; if (q.vel.y < -T.maxFall) q.vel.y = -T.maxFall; q.diving = dive;
    }
    move(q, dt);
    q.speed = Math.hypot(q.vel.x, q.vel.z); if (q.speed > .8) face(q, q.vel.x, q.vel.z, 1 - Math.exp(-(q.grounded ? 14 : 7) * dt)); if (q.grounded && !['held', 'cine'].includes(q.state) && !(q.state === 'land' && q.stateTime < .16) && !(q.state === 'tumble' && q.stun > 0)) set(q, q.speed > .7 ? 'run' : 'idle');
  }
  // HOP in the air pulls the rubber short: you fly into each other's arms, and that throws you both up once more
  function reel(q) { G.input.p[q.i].hop.buffer = 0; reeled = true; far = true; const p = q.partner, l = q.pos.distanceTo(p.pos) || 1; t0.copy(p.pos).sub(q.pos).divideScalar(l); const v = 7 + l * 1.1; reelT = .55; if (p.grounded || p.planted) { q.vel.set(t0.x * v * 1.5, Math.max(q.vel.y, t0.y * v * 1.5 + 5), t0.z * v * 1.5); } else { const vx = (q.vel.x + p.vel.x) / 2, vy = Math.max(1.5, (q.vel.y + p.vel.y) / 2 + 2), vz = (q.vel.z + p.vel.z) / 2; q.vel.set(vx, vy, vz).addScaledVector(t0, v); p.vel.set(vx, vy, vz).addScaledVector(t0, -v); } for (const o of both) if (!o.grounded) { set(o, 'fly'); o.since = Math.max(o.since, .25); } ev('reel', { i: q.i, pos: q.pos.clone() }); }
  let reeled = false, reelT = 0;
  function hop(q) { G.input.p[q.i].hop.buffer = 0; q.vel.y = T.hop + (q.mover ? Math.max(0, q.mover.velocity.y) : 0); lift(q); set(q, 'hop'); q.since = 1; ev('hop', { i: q.i, pos: q.pos.clone() }); }
  function move(q, dt) {
    const len = q.vel.length() * dt, n = Math.max(1, Math.ceil(len / .3)), h = dt / n;
    for (let i = 0; i < n; i++) {
      const y0 = q.pos.y; q.pos.addScaledVector(q.vel, h); if (q.ghost > 0) continue;
      contacts.length = 0; ro.copy(q.pos); if (q.grounded) ro.y += .3; const c = G.physics.capsule(ro, T.radius, q.tall - (q.grounded ? .3 : 0), contacts);
      if (c) { q.pos.x += c.push.x; q.pos.z += c.push.z; if (!q.grounded) q.pos.y += c.push.y; for (const k of contacts) { const N = k.normal; if (N.y > .55) continue; const into = q.vel.dot(N); if (into >= 0) continue; if (N.y < -.55) { q.vel.y = Math.min(0, q.vel.y); continue; } q.wall.copy(N); q.wallT = .15; const hard = -into; q.vel.addScaledVector(N, -into * (!q.grounded && hard > 9 ? 1.4 : 1)); if (!q.grounded && hard > 9 && q.bounceT <= 0) { q.bounceT = .3; ev('bounce', { pos: q.pos.clone(), i: q.i, wall: true, speed: hard }); } } }
      if (!q.grounded && q.wallT > 0 && q.vel.y < 7) mantle(q);
      const f = under(q, T.step + .1, q.grounded ? T.step : .05), hit = f && f.normal.y > .5;
      if (q.grounded) { if (hit) { q.pos.y = f.point.y; q.normal.copy(f.normal); { const w = wetAt(q, f); if (w && !q.wet && q.speed > 3) ev('slip', { i: q.i, pos: q.pos.clone(), speed: q.speed }); q.wet = w; } q.mover = f.mover; } else { q.coyote = .12; lift(q); q.coyote = .12; set(q, 'hop'); } }
      else if (hit && q.vel.y <= 0.01 && q.pos.y <= f.point.y + .03) { q.pos.y = f.point.y; land(q, f); }
    }
  }
  // Nobody hangs on a rail or in a gap: half a second in the air without getting anywhere and the rubber flicks you out
  function freeze(q, dt) { if (q.grounded || q.held || q.ghost > 0 || (S.on && S.fly === q)) { q.hang = 0; q.hangP = null; return; } if (!q.hangP || q.hangP.distanceTo(q.pos) > .45) { q.hangP = q.hangP ? q.hangP.copy(q.pos) : q.pos.clone(); q.hang = 0; return; } if ((q.hang += dt) > .5) { q.hang = 0; const p = q.partner; fetch(q, p.grounded ? p.pos : p.safe, .8); ev('snap', { i: q.i, pos: q.pos.clone() }); } }
  function mantle(q) { if (q.climbs > 2) return; const push = q.mag ? -(q.wish.x * q.wall.x + q.wish.z * q.wall.z) : -.1; if (push < .15 && q.state !== 'fly' && q.state !== 'sail') return; if (push < -.3) return; const h = G.physics.raycast(ro.set(q.pos.x - q.wall.x * .9, q.pos.y + T.mantle + .1, q.pos.z - q.wall.z * .9), DOWN, T.mantle, noTrig); if (!h || h.normal.y < .7) return; const up = h.point.y - q.pos.y; if (up < .1) return; q.vel.y = Math.sqrt(2 * T.g * (up + .45)); q.vel.x = -q.wall.x * 4; q.vel.z = -q.wall.z * 4; q.wallT = 0; q.climbs = (q.climbs || 0) + 1; }
  function land(q, f) {
    const down = -q.vel.y, bn = f.mesh?.userData.bounce; if (bn && !(G.input.p[q.i].hold.down)) { q.vel.y = clamp(down * .85 + 3, 11, 21) * (bn === true ? 1 : bn); q.since = Math.max(q.since, .3); set(q, 'fly'); ev('bounce', { pos: q.pos.clone(), i: q.i, speed: down, mesh: f.mesh }); return; }
    q.climbs = 0; q.grounded = true; q.mover = f.mover; q.wet = wetAt(q, f); q.normal.copy(f.normal); q.vel.y = 0; if (q.mover) q.vel.sub(G.physics.pointVelocity(q.mover, q.pos, mv)); const fast = Math.hypot(q.vel.x, q.vel.z); if (down > 20 || fast > 19) { q.stun = .24; set(q, 'tumble'); } else set(q, 'land'); if (down > 3) ev('land', { i: q.i, speed: down, surface: f.mesh?.userData.surface || f.mesh?.material?.name || 'stone', pos: q.pos.clone() }); if (!q.mover && f.normal.y > .9) q.safe.copy(q.pos);
  }
  // One thing after another without both standing still: that is a combo, and only two can make one
  function link(kind) { chain = chainT > 0 ? chain + 1 : 1; chainT = 2.6; D.combo = chain; const s = stats(); s.combo = Math.max(s.combo || 0, chain); if (chain > 1) ev('combo', { n: chain, kind, pos: D.mid.clone() }); }
  // Just caught each other in the air? HOLD throws your partner on from there, twice per flight
  function rethrow(dt) { caught -= dt; if (a.grounded || b.grounded) { air = 0; } if (!S.on) chainT -= dt * (a.grounded && b.grounded ? 2.5 : 1); if (caught <= 0 || a.grounded || b.grounded || air >= 2 || S.on) return; const q = G.input.p[0].hold.pressed ? a : G.input.p[1].hold.pressed ? b : null; if (!q) return; const p = q.partner; caught = 0; air++; reeled = false; t0.copy(q.mag ? q.wish : p.mag ? p.wish : head).setY(0).normalize(); p.pos.addScaledVector(t0, .6); p.pos.y += .4; p.vel.set(t0.x * 14, 12.5, t0.z * 14); q.vel.set(t0.x * 1.5, 4, t0.z * 1.5); for (const o of both) { set(o, 'fly'); o.since = 0; } q.noDive = .5; yank = { hub: q, fly: p, t: 0, v: p.vel.clone().multiplyScalar(.95) }; far = false; stats().throws++; link('rethrow'); ev('release', { i: p.i, by: q.i, speed: 18, air: true }); ev('fly', { i: p.i, speed: 18 }); G.hitstop(.05); G.cam?.shake?.(.2); for (const o of both) G.input.rumble(o.i, .7, .15); }
  // near each other in the air: you simply have each other
  function meet() {
    const L = a.pos.distanceTo(b.pos); if (L > 4.2) far = true; if (!far || L > T.near || S.on || (a.grounded && b.grounded) || a.ghost > 0 || b.ghost > 0 || a.held || b.held) return; const f = !a.grounded ? a : b, o = f.partner; if (f.since < .25) return; far = false; reelT = 0; caught = .6; reeled = false; link('catch'); apart = 0; stats().catches++; ev('catch', { pos: D.mid.clone(), i: f.i, air: !o.grounded }); G.hitstop(.05); G.cam?.shake?.(.15); for (const q of both) G.input.rumble(q.i, .8, .12);
    if (o.planted) return; t0.copy(f.vel).add(o.vel).multiplyScalar(o.grounded ? .4 : .5); for (const q of both) { q.vel.x = t0.x; q.vel.z = t0.z; q.vel.y = Math.max(7.5, t0.y); lift(q); set(q, 'fly'); q.since = .3; } yank = null;
  }
  function after(dt) {
    const sea = G.game.level?.sea, low = Math.max(G.game.level?.killY ?? -30, typeof sea === 'number' ? sea - .3 : -1e9);
    for (const q of both) { q.flying = !q.grounded && ['swung', 'fly', 'sail'].includes(q.state); if (q.pos.y < low && !(q.ghost > 0)) { ev('splash', { i: q.i, pos: q.pos.clone(), sea: typeof sea === 'number' }); const p = q.partner, to = p.grounded && p.pos.y > low + .3 && p.pos.distanceTo(q.pos) < 16 ? p.pos : p.ghost > 0 && p.goal && p.goal.distanceTo(q.pos) < 30 ? p.goal : shore(q, low) || (q.safe.y > low + .3 ? q.safe : p.safe); q.goal = V().copy(to); q.pos.y = low + .1; fetch(q, to, 1.05); } if (!(S.on && (S.hub === q || S.fly === q))) q.charge = heat; }
    D.mid.copy(a.pos).add(b.pos).multiplyScalar(.5); D.arm.length = a.pos.distanceTo(b.pos); const L = D.arm.length, tn = S.on ? .35 + .65 * S.c : heat ? .6 + .4 * heat : clamp((L - T.rest) / 4); D.arm.tension += (tn - D.arm.tension) * Math.min(1, dt * 12 || 1);
    if (a.flying || b.flying) { const s = stats(); s.highest = Math.max(s.highest || 0, a.pos.y, b.pos.y); } if (dt === 0) arm();
  }
  function arm() { // shoulder to shoulder: hangs when slack, bows out behind the one who is whipped
    const P = D.arm.points, ya = a.tall * .62, yb = b.tall * .7, L = D.arm.length, sag = (1 - D.arm.tension) * clamp(3.2 - L * .28, .25, 2.2) * .5, bow = S.on ? S.r * .1 * S.dir * (S.fly === b ? -1 : 1) : 0; d.copy(b.pos).sub(a.pos); const carry = (D.arm.load || 0) > 0 && a.grounded && b.grounded && !S.on ? 1 : 0; over += (carry - over) * .12; const l = Math.hypot(d.x, d.z) || 1, px = d.z / l, pz = -d.x / l; for (let i = 0; i < NP; i++) { const t = i / (NP - 1), s = Math.sin(t * Math.PI); P[i].set(a.pos.x + d.x * t + px * bow * s, lerp(a.pos.y + ya, b.pos.y + yb, t) - sag * s * (1 - over) + over * Math.max(0, 2.5 - 1.2) * Math.min(1, s * 1.6), a.pos.z + d.z * t + pz * bow * s); }
  }
  // It is yours: both let go by themselves and jump for joy, nobody stands about holding
  let joy = 0; G.events.on('ours', () => { joy = .35; }); D.joy = dt => { if (joy > 0 && (joy -= dt) <= 0) { heat = 0; if (S.on) return; for (const q of both) { if (q.held) continue; q.spent = true; q.planted = false; if (q.grounded) { q.vel.set(0, 7.5, 0); lift(q); set(q, 'hop'); q.since = 1; } } } };
  G.baron = createBaron(G); const aim = createAim(G); return D;
}
