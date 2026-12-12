// What the Drafts do with themselves when they are not hunting him.
//
// They are awake whenever he is near the Margin, and most of the time they are not after him at all:
// he is across the last line, out of reach, and they have their own business. What they want is
// what they lack, to be finished, so nearly everything they do is about being drawn:
//
//  - TRACING (Scrawls). A Scrawl goes to the still life or the Unfired Row and traces one of the
//    things on it with its worked hand: the arm held out, a terracotta line going round the thing's
//    outline as the hand goes round. While it traces, the thing fills in a little (study.js); it
//    slips back once they leave it.
//  - MIRRORING (Scrawls). When he stands across the line from them, empty-handed, one comes to the
//    line opposite him and copies him: walks when he walks, crouches when he crouches, hops when he
//    jumps, thins when he goes to light. If he keeps still, it measures him.
//  - REACHING (Scrawls). The moths never cross the line (fauna.js). A Scrawl comes to the line by
//    them and holds its hand out across it, slowly, toward them; they go.
//  - GROOMING (Hatchers). One Hatcher redraws another's back: it settles behind the other, which
//    crouches and keeps still, and scribbles the bundles of hatching back on. Mostly after throwing.
//  - TAKING KEPT LINES. A kept line left lying (drafts.js) draws them; if he does not take it, one of
//    them will, and it becomes more finished for it, and harder to undo.
//  - WATCHING THE OUREN. When one of the Ouren comes to the Mouth to listen, the Drafts come to the
//    line opposite and study them: the Scrawls take their measure; the Hatchers hunker and watch.
//    The Ouren cannot see them, but they can hear the scratching (village.js, reactions.js).
//  - STAMPING (Scrawls). The crumbs their corrections shed (crumbs.js) eat graphite, and a Scrawl is
//    graphite: one with crumbs about its feet stamps at them, hard, and the ones it catches go to dust.
//  - RE-RULING (Hatchers). The crumbs eat the Makers' ruled lines off the ground. A Hatcher goes along
//    an eaten line low, one hand on the ground, and draws it in again: someone keeps the perspective.
//  - EACH HAS ITS HABIT (drafts.js gives them out): the measurer studies the others; the one whose maker
//    never drew its face keeps drawing itself one (and its next correction rubs it out with the head); the
//    tracer always goes back to the cone; the copier practises on the others; one goes to the Edge to
//    measure the horizon line; one Hatcher grooms, the other keeps the ruled ground.
//  - STUDYING EACH OTHER (Scrawls). One stands off another and takes its measure, then comes up close and
//    rubs out the other's abandoned arm and draws it again, a little further on. Practising.
//  - THE CLASS. At the turn of the day they all come to the still life and stand round it in a ring, the
//    Scrawls measuring it in turn, the Hatchers crouched: as if someone were about to come and teach them.
//  - HUSH. When Oru sings out over the line at the Mouth (stories.js), they stop, and face the song, and do not
//    scratch at all; the Unfired Row fills in a little while it lasts.
//  - SITTING FOR THEM (Ochre's memory). When he holds a pose, the hunt goes out of them: they come and
//    stand round him and draw him, the Scrawls measuring and tracing his outline, the Hatchers crouched,
//    hatching. When he moves they leave the drawing on the ground (portrait.js).
//  - and wandering, standing about, correcting themselves, hunkering and looking at the horizon line.
//
// Anything that alarms them (he crosses onto blank ground, raises the arm near them, strikes or
// fires) ends all of it: drafts.js keeps the alarm, and each kind's think() turns to the hunt.

import { clamp, ease } from './draft.js';

const rnd = Math.random;

/** A point the Drafts may walk to: on the Margin, short of the line, short of the Edge. */
export function margin(D, x, z, out = {}) {
  out.x = clamp(x, -15, 17); out.z = clamp(z, -57.3, D.lineZ(out.x) - 0.9);
  return out;
}

/** Walk toward (x, z) at `sp`, easing in; true once within r. Sets the facing. */
function walkTo(s, x, z, sp, r = 0.5) {
  const tx = x - s.pos.x, tz = z - s.pos.z, d = Math.hypot(tx, tz);
  if (d < r) { s.vel.multiplyScalar(0.75); return true; }
  const k = clamp(d / 1.2, 0.3, 1) * sp;
  s.vel.set(tx / d * k, 0, tz / d * k);
  s.faceYaw = Math.atan2(tx, tz);
  return false;
}
const faceTo = (s, x, z) => { s.faceYaw = Math.atan2(x - s.pos.x, z - s.pos.z); };
/** The pitch from its shoulder up (or down) to a point, for an arm held out at it. */
const aimAt = (s, p) => clamp(Math.atan2(p.y - (s.pos.y + 2.05 * s.scale), Math.hypot(p.x - s.pos.x, p.z - s.pos.z)), -0.9, 0.8);

/** The Hollow's time of day (0-1), or midday if there is no Hollow. */
const phaseOf = (D) => (D.app.village ? D.app.village.phase : 0.5);
const classTime = (D) => { const p = phaseOf(D); return p > 0.86 && p < 0.97; };
const singing = (p) => !!(p && p.anim && p.anim.gest && !p.anim.gest.end && p.anim.gest.name === 'sing');

function choose(s, player, d) {
  const D = s.drafts, scrawl = s.kind !== 'hatcher', r = rnd(), H = s.habit;   // gestures live as Scrawls do
  const Vp = D.visitor;
  if (D.sitting && d < 22) return { k: 'sit', dur: 1e9, slot: D.sitN++, a: Math.atan2(s.pos.x - player.pos.x, s.pos.z - player.pos.z) };
  if (Vp && singing(Vp) && Math.hypot(Vp.pos.x - s.pos.x, Vp.pos.z - s.pos.z) < 34) return { k: 'hush', dur: 30 };
  if (classTime(D)) return { k: 'class', dur: 60 };
  if (Vp && Math.hypot(Vp.pos.x - s.pos.x, Vp.pos.z - s.pos.z) < 30 && D.watchN < 4) return { k: 'watch', dur: 18 + rnd() * 8, slot: D.watchN++ };
  if (scrawl && D.canMirror(s, player, d)) { D.mirrorer = s; return { k: 'mirror', dur: 40, cr: 0, still: 0 }; }
  const kept = D.keptFor(s);
  if (kept) { kept.claim = s; return { k: 'take', dur: 25, kept }; }
  if (scrawl) {
    if (H === 'face' && r < 0.4) return { k: 'face', dur: 8 + rnd() * 3 };
    if (H === 'edge' && r < 0.4) return { k: 'edge', dur: 12 + rnd() * 6 };
    if ((H === 'copier' && r < 0.4) || (H === 'measurer' && r < 0.22)) {
      const o = D.list.find((q) => q !== s && q.alive && q.kind === 'scrawl' && q.mode === 'life' && q.act && ['wander', 'stand'].includes(q.act.k) && Math.hypot(q.pos.x - s.pos.x, q.pos.z - s.pos.z) < 16);
      if (o) { o.act = { k: 'held', t: 0, dur: 14, by: s }; return { k: 'study', dur: 14, o, at: null }; }
    }
    if (r < 0.3 && D.crumbs.count(s.pos.x, s.pos.z, 3.2)) return { k: 'stamp', dur: 12, ph: -1, n: 0 };
    const m = D.mothNear(s.pos.x, s.pos.z, 15);
    if (m && r < 0.4) return { k: 'reach', dur: 6 + rnd() * 3, moth: m };
    if (r < 0.75) { const mk = D.freeMark(s, H === 'tracer'); if (mk) return { k: 'trace', dur: 10 + rnd() * 8, mark: mk, ph: rnd() * 6, at: null }; }
    if (r < 0.9) return wander(s);
    return { k: 'stand', dur: 3 + rnd() * 4 };
  }
  const run = r < (H === 'ruler' ? 0.9 : 0.5) && eatenRun(s);
  if (run) { D.margin.ground.ruler = s; return { k: 'rule', dur: 40, list: run, i: 0 }; }
  const o = D.groomPartner(s);
  if (o && r < (H === 'groomer' ? 0.8 : 0.4)) { o.act = { k: 'groomed', t: 0, dur: 11, by: s }; return { k: 'groom', dur: 11, o, beat: 0 }; }
  if (r < 0.7) return wander(s);
  if (r < 0.9) return { k: 'hunker', dur: 5 + rnd() * 6 };
  return { k: 'scribble', dur: 2.5 + rnd() * 2 };
}
/** A ruled line on the ground that the crumbs have eaten into, nearest first: its segments in order from our end. */
function eatenRun(s) {
  const G = s.drafts.margin.ground;
  if (G.ruler && G.ruler !== s && G.ruler.alive && G.ruler.act && G.ruler.act.k === 'rule') return null;
  let best = null, bd = 22;
  for (const g of G.segs) if (g.ground && g.eaten > 0.35) { const d = Math.hypot(g.x - s.pos.x, g.z - s.pos.z); if (d < bd) { bd = d; best = g; } }
  if (!best) return null;
  const run = G.segs.filter((g) => g.run === best.run && g.eaten > 0.08);
  const a = run[0], b = run[run.length - 1];
  if (Math.hypot(b.x - s.pos.x, b.z - s.pos.z) < Math.hypot(a.x - s.pos.x, a.z - s.pos.z)) run.reverse();
  return run;
}
function wander(s) {
  const a = rnd() * 6.2832, l = 2 + rnd() * 6, p = margin(s.drafts, s.home.x + Math.cos(a) * l, s.home.z + Math.sin(a) * l);
  return { k: 'wander', dur: 16, x: p.x, z: p.z, arrived: -1 };
}

function valid(s, A, player, d) {
  const D = s.drafts;
  switch (A.k) {
    case 'mirror': return D.canMirror(s, player, d);
    case 'take': return A.kept.got < 0 && A.kept.claim === s && D.kept.includes(A.kept);
    case 'watch': return !!D.visitor;
    case 'sit': return D.sitting;
    case 'groom': return A.o.alive && A.o.mode === 'life' && A.o.act && A.o.act.k === 'groomed' && A.o.act.by === s;
    case 'groomed': return A.by.alive && A.by.mode === 'life' && A.by.act && A.by.act.k === 'groom' && A.by.act.o === s;
    case 'rule': return s.drafts.margin.ground.ruler === s;
    case 'hush': return !!D.visitor && singing(D.visitor);
    case 'class': return classTime(D);
    case 'study': return A.o.alive && A.o.mode === 'life' && A.o.act && A.o.act.k === 'held' && A.o.act.by === s;
    case 'held': return A.by.alive && A.by.mode === 'life' && A.by.act && A.by.act.k === 'study' && A.by.act.o === s;
    case 'reach': return A.moth.flee < 0.9 || A.t < 1;
    default: return true;
  }
}

const ACTS = {
  wander(s, A) {
    s.turn(A.dt, 3);
    if (walkTo(s, A.x, A.z, s.kind === 'scrawl' ? 0.95 : 0.8, 0.6)) { if (A.arrived < 0) { A.arrived = A.t; A.dur = A.t + 1.5 + rnd() * 2.5; } return false; }
    return true;
  },
  stand(s, A, P) {
    s.vel.multiplyScalar(0.8);
    s.faceYaw = s.yaw + 0.4 * Math.sin(A.t * 0.5 + s.seed); s.turn(A.dt, 1.5);
    P.look = 0.7 * Math.sin(A.t * 0.37 + s.seed); P.tilt = 0.15 * Math.sin(A.t * 0.6);
    return false;
  },
  /** At the still life or the row: round and round the outline of one thing, with the worked hand. */
  trace(s, A, P) {
    const D = s.drafts, M = A.mark;
    if (!A.at) {
      // stand off it on whichever side we came from, a long arm's length out
      const dx = s.pos.x - M.pos.x, dz = s.pos.z - M.pos.z, l = Math.hypot(dx, dz) || 1, k = M.r + 1.15;
      A.at = margin(D, M.pos.x + dx / l * k, M.pos.z + dz / l * k);
    }
    if (!walkTo(s, A.at.x, A.at.z, 1.1, 0.45)) { s.turn(A.dt, 4); A.on = 0; return true; }
    faceTo(s, M.pos.x, M.pos.z); s.turn(A.dt, 5);
    A.on = Math.min(1, (A.on || 0) + A.dt * 2.5);
    // the stylus: a point going round the thing's outline, as seen from where it stands
    A.ph += A.dt * 1.5;
    const sx = Math.cos(s.yaw), sz = -Math.sin(s.yaw), r = M.r * 1.04;
    const p = s.stylus || (s.stylus = M.pos.clone());
    p.set(M.pos.x + sx * Math.cos(A.ph) * r, M.pos.y + Math.sin(A.ph) * r, M.pos.z + sz * Math.cos(A.ph) * r);
    s.trailPush(p);
    P.measure = ease(A.on); P.aim = aimAt(s, p); P.sweep = 0.12 * Math.cos(A.ph); P.tilt = 0.25 * A.on;
    s.sight = { p, h: 0 };
    if (A.on >= 1) { M.study.traced(M.part, A.dt); if (s.dist < 24) D.note('trace'); }
    if (A.t > A.dur - 0.6) A.on = Math.max(0, A.on - A.dt * 4);
    return false;
  },
  /** Opposite him at the line: his walk, his crouch, his jumps, his thinning to light. */
  mirror(s, A, P, player, d) {
    const D = s.drafts, pp = player.pos;
    const want = margin(D, pp.x, -99);
    want.z = D.lineZ(want.x) - 0.6;
    const tx = want.x - s.pos.x, tz = want.z - s.pos.z, td = Math.hypot(tx, tz);
    const sp = clamp(td * 1.6, 0, 2.6);
    let moving = false;
    if (td > 0.15) { s.vel.set(tx / td * sp, 0, tz / td * sp); moving = sp > 0.4; } else s.vel.multiplyScalar(0.6);
    faceTo(s, pp.x, pp.z); s.turn(A.dt, 7);
    A.cr += ((player.crouching ? 0.55 : 0) - A.cr) * Math.min(1, A.dt * 7);
    P.crouch = A.cr;
    for (const e of player.events) if (e.type === 'jump' && s.hopY <= 0.001) s.hopV = 3.0;
    if (player.state === 'wave') s.erase = Math.max(s.erase, 0.5 + 0.1 * Math.sin(A.t * 20));
    // if he keeps still, it takes his measure
    A.still = player.speed < 0.2 ? A.still + A.dt : 0;
    const m = A.still > 2.5 ? clamp(((A.still - 2.5) % 6) / 0.35, 0, 1) * (((A.still - 2.5) % 6) < 1.8 ? 1 : 0) : 0;
    P.measure = m; P.aim = m ? aimAt(s, { x: pp.x, y: pp.y + 1.2, z: pp.z }) : 0;
    if (m > 0.5) s.sight = { p: s._spp.set(pp.x, pp.y + 1.2, pp.z), h: 1.85, at: pp };
    P.look = 0;
    if (A.t > 3 && d < 9) D.note('mirror');
    return moving;
  },
  /** At the line by the moths, the worked hand held out across it toward them. */
  reach(s, A, P) {
    const D = s.drafts, m = A.moth.p;
    const want = margin(D, m.x, -99); want.z = D.lineZ(want.x) - 0.65;
    const there = walkTo(s, want.x, want.z, 1.2, 0.8);
    s.turn(A.dt, 4);
    if (!there && Math.hypot(m.x - s.pos.x, m.z - s.pos.z) > 3) { A.on = 0; return true; }
    faceTo(s, m.x, m.z);
    A.on = Math.min(1, (A.on || 0) + A.dt * 0.7);                       // slowly, as if not to frighten them
    P.measure = ease(A.on); P.aim = aimAt(s, m); P.lean = 0.25 * A.on; P.tilt = 0.3 * A.on;
    s.sight = { p: m, h: 0, faint: true };
    const hand = s.handPos();
    if (A.on > 0.6 && Math.hypot(hand.x - m.x, hand.y - m.y, hand.z - m.z) < 1.7) { D.fauna && D.fauna.scare(A.moth, hand.x, hand.z); }
    if (A.on > 0.5 && s.dist < 22) D.note('reach');
    return false;
  },
  /** One of the Ouren at the Mouth: come to the line opposite and study them. */
  watch(s, A, P) {
    const D = s.drafts, V = D.visitor.pos, hatch = s.kind !== 'scrawl';
    const want = margin(D, V.x + (A.slot - 1.5) * 1.7, -99); want.z = D.lineZ(want.x) - 0.7 - (hatch ? 2.4 : 0);
    const there = walkTo(s, want.x, want.z, 1.1, 0.5);
    if (there) faceTo(s, V.x, V.z);
    s.turn(A.dt, 4);
    if (hatch) { P.crouch = there ? 0.45 : 0; P.look = 0.3 * Math.sin(A.t * 0.4 + s.seed); return !there; }
    const ph = (A.t + A.slot * 1.7) % 5.5, m = there && ph < 2 ? clamp(ph / 0.35, 0, 1) * clamp((2 - ph) / 0.3, 0, 1) : 0;
    P.measure = m; P.aim = aimAt(s, { x: V.x, y: V.y + 0.6, z: V.z }); P.tilt = 0.25;
    if (m > 0.5) s.sight = { p: s._spp.set(V.x, V.y + 0.55, V.z), h: 0.95, at: V };
    if (there && s.dist < 32) D.note('mouth');
    return !there;
  },
  /** A kept line left lying: go and take it. */
  take(s, A) {
    const k = A.kept;
    s.turn(A.dt, 5);
    if (walkTo(s, k.x, k.z, s.kind === 'scrawl' ? 1.7 : 1.5, 0.7)) { s.drafts.takeKept(s, k); A.dur = A.t + 1.2; return false; }
    return true;
  },
  /** Behind another Hatcher, scribbling its bundles back on. */
  groom(s, A, P) {
    const o = A.o, fx = Math.sin(o.yaw), fz = Math.cos(o.yaw);
    const there = walkTo(s, o.pos.x - fx * 0.85, o.pos.z - fz * 0.85, 1.3, 0.3);
    s.turn(A.dt, 5);
    if (!there) return true;
    faceTo(s, o.pos.x, o.pos.z);
    P.groom = 1;
    A.beat += A.dt;
    if (A.beat > 1.4) { A.beat = 0; if (o.quills < 6) o.quills++; s.drafts.onGroom(s); }
    if (s.dist < 24) s.drafts.note('groom');
    return false;
  },
  groomed(s, A, P) {
    const g = A.by;
    s.vel.multiplyScalar(0.7);
    faceTo(s, 2 * s.pos.x - g.pos.x, 2 * s.pos.z - g.pos.z); s.turn(A.dt, 2);     // its back to the groomer
    P.crouch = 0.5; P.look = 0.25 * Math.sin(A.t * 0.3);
    return false;
  },
  /** Low on its knuckles, looking at him if he is about, else out at the horizon line. */
  hunker(s, A, P, player, d) {
    s.vel.multiplyScalar(0.8);
    if (d < 20) faceTo(s, player.pos.x, player.pos.z); else faceTo(s, 1, -80);
    s.turn(A.dt, 2);
    P.crouch = 0.5 * Math.min(1, A.t * 2); P.look = 0.35 * Math.sin(A.t * 0.5 + s.seed);
    return false;
  },
  /** Crumbs about its feet: the knee up, and down hard on them. Three times, or till they are gone. */
  stamp(s, A, P) {
    const D = s.drafts, C = D.crumbs;
    s.turn(A.dt, 5);
    if (A.ph < 0) {
      const c = C.nearest(s.pos.x, s.pos.z, 4.5);
      if (!c) { A.dur = A.t; return false; }
      if (!walkTo(s, c.p.x, c.p.z, 1.2, 0.8)) return true;
      faceTo(s, c.p.x, c.p.z); A.ph = 0; A.hit = false;
    }
    s.vel.multiplyScalar(0.6);
    A.ph += A.dt;
    const u = A.ph;
    P.stamp = u < 0.5 ? ease(u / 0.5) : u < 0.62 ? 1 - ease((u - 0.5) / 0.12) : 0;
    P.headX = 0.45;
    if (!A.hit && u >= 0.62) {
      A.hit = true;
      const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), x = s.pos.x + fx * 0.55 * s.scale, z = s.pos.z + fz * 0.55 * s.scale;
      const n = C.stamp(x, z, 1.3);
      if (s.dist < 26) D.app.sound.clack(s.pos, 0.5);
      if (s.dist < 10) D.app.cam.shake = Math.max(D.app.cam.shake, 0.012);
      if (n && D.app.lives) D.app.lives.note('crumb-stamp', s.pos.x, s.pos.z, 18);
    }
    if (u > 1.15) { A.ph = -1; if (++A.n >= 3) A.dur = A.t; }
    return false;
  },
  /** Along a ruled line the crumbs have eaten, low, one hand on the ground, drawing it in again. */
  rule(s, A, P) {
    const G = s.drafts.margin.ground;
    while (A.i < A.list.length && A.list[A.i].eaten <= 0) A.i++;
    if (A.i >= A.list.length) { A.dur = A.t; return false; }
    const g = A.list[A.i];
    s.turn(A.dt, 4);
    const d = Math.hypot(g.x - s.pos.x, g.z - s.pos.z), there = walkTo(s, g.x, g.z, 0.55, 0.3);
    A.on = Math.min(1, Math.max(0, (A.on || 0) + A.dt * (d < 2.2 ? 3 : -3)));
    P.rule = ease(A.on); P.crouch = 0.25 * A.on;
    // crumbs coming along behind to eat it again: a swipe of the free hand, and they go
    A.swat = Math.max(0, (A.swat || 0) - A.dt);
    const C = s.drafts.crumbs, cr = C.nearest(s.pos.x, s.pos.z, 1.3);
    if (cr && A.swat <= 0 && cr.state !== 'flee') {
      A.swat = 0.5; C.flee(cr, s.pos.x, s.pos.z, 2.6);
      if (s.dist < 20 && s.drafts.app.lives) s.drafts.app.lives.note('crumb-swat', s.pos.x, s.pos.z, 20);
    }
    if (A.swat > 0) P.throw = -Math.sin(A.swat / 0.5 * Math.PI) * 0.8;
    if (d < 1.1) {
      g.eaten = Math.max(0, g.eaten - A.dt * 1.1); G.refresh();
      if (s.dist < 24 && s.drafts.app.lives) s.drafts.app.lives.note('crumb-rule', s.pos.x, s.pos.z, 24);
    }
    return !there;
  },
  /** Oru singing over the line: still, facing the song. No scratching at all. */
  hush(s, A, P) {
    const V = s.drafts.visitor;
    s.vel.multiplyScalar(0.7);
    if (V) faceTo(s, V.pos.x, V.pos.z);
    s.turn(A.dt, 2);
    P.tilt = 0.3 * Math.min(1, A.t); P.look = 0; P.crouch = s.kind === 'scrawl' ? 0 : 0.3;
    if (A.t > 3 && s.dist < 30) s.drafts.note('hush');
    return false;
  },
  /** The turn of the day: round the still life in a ring, as if a class were about to begin. */
  class(s, A, P) {
    const D = s.drafts, M = D.margin.studies[0], i = D.list.indexOf(s), n = D.list.length;
    const a = -2.2 + 4.4 * (i + 0.5) / n, rr = s.kind === 'scrawl' ? 3.9 : 3.1;
    const want = margin(D, M.pos.x + Math.sin(a) * rr, M.pos.z + Math.cos(a) * rr);
    s.turn(A.dt, 4);
    if (!walkTo(s, want.x, want.z, 1.0, 0.35)) return true;
    faceTo(s, M.pos.x, M.pos.z); s.turn(A.dt, 4);
    if (s.kind !== 'scrawl') { P.crouch = 0.45; P.look = 0.2 * Math.sin(A.t * 0.4 + s.seed); }
    else {
      // in turn, round the ring, each holds its thumb up to it
      const ph = (A.t + i * 2.1) % (n * 2.1), m = clamp(ph / 0.35, 0, 1) * clamp((2.1 - ph) / 0.35, 0, 1);
      const top = s._spp.set(M.pos.x, M.pos.y + 2.6, M.pos.z);
      P.measure = m; P.aim = aimAt(s, top); P.tilt = 0.2;
      if (m > 0.5) s.sight = { p: top, h: 2.6, at: M.pos };
    }
    if (s.dist < 30) D.note('class');
    return false;
  },
  /** The one with no face: the worked hand up to its own blank head, drawing one. It never lasts. */
  face(s, A, P) {
    s.vel.multiplyScalar(0.75);
    s.turn(A.dt, 2);
    A.on = Math.min(1, (A.on || 0) + A.dt * 2) * Math.min(1, (A.dur - A.t) * 2);
    P.faceDraw = ease(Math.max(0, A.on)); P.tilt = -0.15 * A.on;
    if (A.on > 0.9) s.face = Math.min(1, (s.face || 0) + A.dt / 6);
    if (s.face > 0.3 && s.dist < 14) s.drafts.note('face');
    return false;
  },
  /** At the Edge: measuring the horizon the Makers ruled across the empty air. */
  edge(s, A, P) {
    const D = s.drafts;
    if (!A.at) A.at = margin(D, 1 + ((s.seed * 7) % 5 - 2.5), -57.2);
    s.turn(A.dt, 4);
    if (!walkTo(s, A.at.x, A.at.z, 1.0, 0.4)) return true;
    faceTo(s, 1, -80); s.turn(A.dt, 3);
    const eye = D.app.world.collision.groundHeight(1, -50, 30) + 1.62, vp = s._spp.set(1, eye, -80);
    const ph = A.t % 5, m = clamp(ph / 0.4, 0, 1) * clamp((3 - ph) / 0.4, 0, 1);
    P.measure = m; P.aim = aimAt(s, vp); P.sweep = 0.1 * Math.sin(A.t * 0.7); P.tilt = 0.2;
    if (m > 0.5) s.sight = { p: vp, h: 0, faint: true };
    if (s.dist < 26) D.note('edge');
    return false;
  },
  /** Practising on another: its measure first, from a little way off, then up close to redraw its abandoned arm. */
  study(s, A, P) {
    const o = A.o;
    const dx = s.pos.x - o.pos.x, dz = s.pos.z - o.pos.z, l = Math.hypot(dx, dz) || 1, k = A.t < 6 ? 2.4 : 0.95;
    const there = walkTo(s, o.pos.x + dx / l * k, o.pos.z + dz / l * k, 1.0, 0.3);
    s.turn(A.dt, 4);
    if (!there) return true;
    faceTo(s, o.pos.x, o.pos.z); s.turn(A.dt, 5);
    if (A.t < 6) {
      const m = clamp((A.t - 0.5) / 0.4, 0, 1) * clamp((5.6 - A.t) / 0.4, 0, 1), head = s._spp.set(o.pos.x, o.pos.y + o.height * 0.95, o.pos.z);
      P.measure = m; P.aim = aimAt(s, head); P.tilt = 0.25;
      if (m > 0.5) s.sight = { p: head, h: o.height, at: o.pos };
    } else {
      P.groom = 1; P.measure = 0.5; P.aim = -0.3;
      if (!A.done && A.t > 7.5 && !o.corr) { A.done = true; o.corr = { ch: ['shL', 'elL', 'wrL'], t: 0, done: false }; if (s.dist < 18) s.drafts.note('study'); }
    }
    return false;
  },
  held(s, A, P) {
    const g = A.by;
    s.vel.multiplyScalar(0.7); faceTo(s, g.pos.x, g.pos.z); s.turn(A.dt, 2);
    P.look = 0; P.tilt = -0.1;
    return false;
  },
  /** He is holding a pose: round him in a loose ring, drawing him. The Scrawls measure, then trace his outline. */
  sit(s, A, P, player) {
    const D = s.drafts, pp = player.pos;
    if (A.at == null) {                       // a place in the ring, near the side it came from, spread by slot
      const a = A.a + ((A.slot % 2) ? 1 : -1) * Math.ceil(A.slot / 2) * 0.72;
      A.ang = a; A.at = {};
    }
    const rr = s.kind === 'hatcher' ? 3.4 : s.kind === 'gesture' ? 3.9 : 4.5;
    margin(D, pp.x + Math.sin(A.ang) * rr, pp.z + Math.cos(A.ang) * rr, A.at);
    s.turn(A.dt, 4);
    if (!walkTo(s, A.at.x, A.at.z, 0.9, 0.5)) { A.on = 0; return true; }
    faceTo(s, pp.x, pp.z); s.turn(A.dt, 5);
    A.on = Math.min(1, (A.on || 0) + A.dt * 2);
    D.drawnT += A.dt; s.sat = (s.sat || 0) + A.dt;
    if (s.kind === 'hatcher') { P.crouch = 0.5; P.redraw = 0.6 + 0.4 * Math.sin(A.t * 9); P.look = 0; return false; }
    const cyc = (A.t + A.slot * 1.3) % 7;
    if (cyc < 2.2) {                          // the thumb up: his measure, crown to heel
      const m = clamp(cyc / 0.35, 0, 1) * clamp((2.2 - cyc) / 0.35, 0, 1), head = s._spp.set(pp.x, pp.y + 1.75, pp.z);
      P.measure = m * A.on; P.aim = aimAt(s, head); P.tilt = 0.25;
      if (m > 0.5) s.sight = { p: head, h: 1.85, at: pp };
      s.trail.length = 0;
    } else {                                  // the stylus going round his outline, as seen from here
      A.ph = (A.ph || 0) + A.dt * 1.3;
      const sx = Math.cos(s.yaw), sz = -Math.sin(s.yaw);
      const p = s.stylus || (s.stylus = pp.clone());
      const u = Math.cos(A.ph), w = Math.sin(A.ph);
      p.set(pp.x + sx * u * 0.42, pp.y + 0.92 + w * 0.95, pp.z + sz * u * 0.42);
      s.trailPush(p);
      P.measure = 0.8 * A.on; P.aim = aimAt(s, p); P.sweep = 0.1 * u; P.tilt = 0.3;
      s.sight = { p, h: 0 };
    }
    if (A.t > 3 && s.dist < 20) D.note('sat');
    return false;
  },
  scribble(s, A, P) { s.vel.multiplyScalar(0.8); P.redraw = Math.min(1, A.t * 3) * Math.min(1, (A.dur - A.t) * 3); return false; },
};

/** One frame of its own life. Returns whether it is walking (for the gait). */
export function live(s, dt, player, d, P) {
  let A = s.act;
  s.sight = null;
  if (A) A.t += dt;
  if (!A || A.t > A.dur || !valid(s, A, player, d)) {
    if (A && A.k === 'mirror' && s.drafts.mirrorer === s) s.drafts.mirrorer = null;
    if (A && A.k === 'take' && A.kept.claim === s) A.kept.claim = null;
    if (A && (A.k === 'trace' || A.k === 'sit')) s.trail.length = 0;
    if (A && A.k === 'rule' && s.drafts.margin.ground.ruler === s) s.drafts.margin.ground.ruler = null;
    A = s.act = choose(s, player, d); A.t = 0;
  }
  A.dt = dt;
  return ACTS[A.k](s, A, P, player, d) ? 1 : 0;
}

/** Leave its own life (to hunt, or to sleep). */
export function leaveLife(s) {
  const A = s.act, D = s.drafts;
  if (A && A.k === 'mirror' && D.mirrorer === s) D.mirrorer = null;
  if (A && A.k === 'take' && A.kept.claim === s) A.kept.claim = null;
  if (A && A.k === 'rule' && D.margin.ground.ruler === s) D.margin.ground.ruler = null;
  s.act = null; s.sight = null; if (s.trail) s.trail.length = 0;
}

