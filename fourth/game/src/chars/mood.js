// What they feel (Pip). Watches the game and decides, for each of the two, a face and a small piece of acting. pair.js draws it.
import * as THREE from 'three';
import { clamp, lerp, ease } from './kit.js';
import { THINGS } from './things.js';
const V = () => new THREE.Vector3();
// eye: how wide, lid: how far down, brow: height and slant (+ = worried, - = cross), smile -1..1, open 0..1, wide: width of the mouth
const F = {
  calm: { eye: 1, lid: 0, bh: 0, bs: 0, smile: .6, open: 0, wide: 1 }, joy: { eye: 1.15, lid: 0, bh: .5, bs: .1, smile: 1, open: .95, wide: 1.25 }, panic: { eye: 1.4, lid: 0, bh: .9, bs: .75, smile: -.6, open: .8, wide: .8, pup: .55 }, strain: { eye: .8, lid: .5, bh: -.5, bs: -.7, smile: -.35, open: 0, wide: 1.4, teeth: 1 },
  dizzy: { eye: 1.2, lid: 0, bh: .2, bs: .3, smile: -.2, open: .35, wide: .8, roll: 1, pup: .7 }, smug: { eye: .95, lid: .62, bh: .3, bs: 0, one: 1, smile: 1, open: 0, wide: 1.3 }, jealous: { eye: 1.05, lid: .25, bh: -.35, bs: -.9, smile: -1, open: 0, wide: .9 }, want: { eye: 1.3, lid: 0, bh: .6, bs: .25, smile: .5, open: .5, wide: .7, pup: 1.35 }, wet: { eye: .16, lid: 0, bh: -.3, bs: .5, smile: -.8, open: 0, wide: 1.2, teeth: 1 }, kiss: { eye: .14, lid: 0, bh: .5, bs: .2, smile: 0, open: .3, wide: .3 }, awe: { eye: 1.35, lid: 0, bh: .8, bs: .2, smile: .2, open: .7, wide: .6 },
};
export function createMood(G) {
  const M = [0, 1].map(i => ({ i, face: { ...F.calm }, name: 'calm', act: '', t: 9, len: 0, gaze: V(), has: false, hand: V(), reach: 0, blink: 2 + i, was: '', air: 0, wetT: 0 })), who = i => i ? G.duo.b : G.duo.a, hats = i => (G.loot.wear?.[i] || []).reduce((s, w) => s + (THINGS[w.kind]?.[1] || .1), 0);
  const play = (i, act, len) => { const m = M[i]; if (m.act === 'dizzy' && m.t < m.len && act !== 'wet') return; m.act = act; m.t = 0; m.len = len; };
  const on = (n, f) => G.events.on(n, e => { try { f(e || {}); } catch { } });
  on('release', e => { const o = e.by != null ? 1 - e.by : e.i; if (o != null) play(o, 'panic', .65); }); on('land', e => { if ((e.speed || 0) > 23 && M[e.i]) play(e.i, 'dizzy', .9); }); on('bounce', e => { if (e.i != null) play(e.i, 'joy', .8); }); on('catch', () => { play(0, 'joy', 1.2); play(1, 'joy', 1.2); }); on('ours', () => { play(0, 'awe', 1.3); play(1, 'awe', 1.3); });
  // she takes it, he has to look at it. Whoever has the taller pile is pleased with himself
  on('loot', e => { play(e.i, 'smug', 2.6); const o = 1 - e.i; play(o, hats(o) > hats(e.i) + .4 ? 'shrug' : 'jealous', 2.4); }); on('splash', e => { if (M[e.i]) M[e.i].wetT = 1; }); on('steward:grab', e => play(e.i, 'panic', 1.4)); on('wish:done', () => { play(0, 'joy', 2.2); play(1, 'joy', 2.2); }); on('cannon', e => { if (e.step === 'load') { play(e.i, 'panic', 7); play(e.by, 'smug', 7); } else { M[e.i].len = 0; play(e.i, 'panic', 1.2); play(e.by, 'joy', .3); } }); on('toy', e => play(e.i, 'joy', 2)); on('steward:freed', e => { play(e.i, 'joy', 1.2); }); on('loot:tease', e => play(e.i, 'want', .9)); on('loot:drop', e => play(e.i, 'panic', .8)); on('snap', e => { if (e.i != null) play(1 - e.i, 'dizzy', 1); });
  const cur = V(); let look = 0;
  return {
    M, F, play, frame(dt) {
      look -= dt; for (const m of M) {
        const q = who(m.i), p = q.partner, st = q.state; m.t += dt; m.has = false; let want = 'calm'; const acting = m.act && m.t < m.len;
        if (m.wetT > 0 && q.grounded && !/tumble|held/.test(st)) { m.wetT = 0; play(m.i, 'wet', 1.15); }
        if (st === 'tumble' && m.act !== 'dizzy') play(m.i, 'dizzy', 1.4); if (acting) want = m.act === 'shrug' ? 'smug' : m.act; else if (st === 'swung' || st === 'fly') want = q.vel.y < -11 ? 'panic' : 'joy'; else if (st === 'sail') want = 'joy'; else if (st === 'tug') want = 'strain'; else if (st === 'planted' && q.mover && G.duo.mover !== null && q.mover.velocity?.lengthSq?.() > 1) want = 'joy'; else if (st === 'planted') want = G.duo.arm.tension > .35 ? 'strain' : 'calm'; else if (st === 'held') want = 'panic'; else if (q.diving) want = 'panic';
        // something hangs above them: look at it, reach for it, it is too high, that is what the partner is for
        m.reach += ((0) - m.reach) * Math.min(1, dt * 6); if (q.grounded && !q.planted && Math.hypot(q.vel.x, q.vel.z) < 2.5 && !acting) { if (look < 0 || !m.goal || m.goal.gone) { m.goal = null; let bd = 49; for (const e of G.loot.placed || []) if (e.kind === 'small') { const dx = e.pos.x - q.pos.x, dz = e.pos.z - q.pos.z, dy = e.pos.y - q.pos.y, d = dx * dx + dz * dz; if (d < bd && dy > 1.2 && dy < 9) { bd = d; m.goal = e; } } } if (m.goal) { m.gaze.copy(m.goal.pos); m.has = true; if (bdNear(m, q) < 4) { want = 'want'; m.reach += (1 - m.reach) * Math.min(1, dt * 14); m.hand.copy(m.goal.pos); } } }
        if (/smug|jealous|shrug/.test(m.act) && acting) { m.gaze.copy(p.pos).y += p.tall ?? 1.6; m.has = true; } else if (!m.has && /planted|tug|idle/.test(st)) { m.gaze.copy(p.pos).y += (p.tall ?? 1.6) * .8; m.has = Math.sin(G.time.t * .6 + m.i * 2) < .55; }
        m.name = want; const f = F[want] || F.calm, k = 1 - Math.exp(-(want === 'panic' || want === 'dizzy' ? 30 : 16) * dt); for (const n of ['eye', 'lid', 'bh', 'bs', 'smile', 'open', 'wide']) m.face[n] = lerp(m.face[n], f[n], k); m.face.one = lerp(m.face.one || 0, f.one || 0, k); m.face.teeth = lerp(m.face.teeth || 0, f.teeth || 0, k); m.face.roll = lerp(m.face.roll || 0, f.roll || 0, k); m.face.pup = lerp(m.face.pup || 1, f.pup || 1, k); if ((m.blink -= dt) < -.1) m.blink = 1.5 + Math.random() * 3; m.shut = m.blink < 0 && f.eye > .5 ? 1 : 0;
      } if (look < 0) look = .4;
    }, reset() { for (const m of M) { m.t = 9; m.act = ''; m.goal = null; m.reach = 0; } },
  };
  function bdNear(m, q) { return Math.hypot(m.goal.pos.x - q.pos.x, m.goal.pos.z - q.pos.z); }
}
