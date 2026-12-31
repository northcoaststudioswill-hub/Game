/* Pretend players for the fight. They press the same buttons, see only what is on the picture, are late, and are sometimes wrong. They do not get
   frightened or curious, so read them against each other and never as a forecast of people.
     masher   walks at the nearest and presses hit
     boxer    fights well and never thinks about the lamp: steps under arms, hits what is open, takes hold of men who block
     lamp     the same hands, and he fetches the bottle first and puts the light out
     edge     the same hands, and he backs off into the dark that was already there and lets them come. The lamp stays lit
     hider    finds the dark and stands in it          idler   does nothing at all */
import { boot } from '../lib/boot.mjs'; import { Rng } from '../../src/core/rng.js';
const turn = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
/* how good a pair of hands: seconds to notice, how much that varies, how often he goes the wrong way, how often he misses it altogether */
export const HANDS = { ordinary: { see: 0.27, vary: 0.09, wrong: 0.14, miss: 0.12, think: 0.22 }, good: { see: 0.21, vary: 0.04, wrong: 0.04, miss: 0.03, think: 0.12 }, clumsy: { see: 0.34, vary: 0.14, wrong: 0.3, miss: 0.28, think: 0.34 } };
export function play(kind, { seed = 1, hands = 'ordinary', limit = 240, at = 'fight_satchel', lamp } = {}) {
  const S = boot(at, { seed: 1147 + seed * 7919 }), g = S.game, F = g.fight, D = F.dez, p = g.player.body, I = g.input, R = new Rng(seed * 104729 + 7), H = HANDS[hands], off = [], n = { under: 0, blocked: 0, friend: 0, unseen: 0, counter: 0, walls: 0, struck: 0, hits: 0 };
  const count = (e, f) => g.bus.on(e, f); count('fight.under', () => n.under++); count('fight.block', () => n.blocked++); count('fight.friend', () => n.friend++); count('fight.wall', () => n.walls++); count('fight.crash', () => n.walls++); count('fight.struck', m => { n.struck++; if (globalThis.LOG) console.log('   struck', F.time.toFixed(1), m.id, m.kind, 'dez', D.state, p.x.toFixed(1), p.z.toFixed(1), 'lit', p.lit.toFixed(1), 'knows', m.know, m.sees); }); count('fight.hit', (m, h) => { n.hits++; if (h === 'unseen') n.unseen++; if (h === 'counter') n.counter++; });
  const seen = new Map(), T = { hit: 0, plan: 0, tap: 0 }; let down = null, dark = 0, home = null;
  const press = a => { if (down) return false; I.sim(a, 1); down = a; return true; }, stick = (x, z, k = 1) => { const l = Math.hypot(x, z); if (l < 1e-3 || !k) { I.sim('move', [0, 0]); return; } const a = Math.atan2(x, z) - g.player.view.yaw; I.sim('move', [-Math.sin(a) * k, Math.cos(a) * k]); };
  const live = () => F.men.filter(m => m.state !== 'down'), dist = m => Math.hypot(m.body.x - p.x, m.body.z - p.z), near = () => live().sort((a, b) => dist(a) - dist(b))[0], to = (x, z, k) => stick(x - p.x, z - p.z, k), quiet = on => I.sim('attend', on ? 1 : 0);
  const open = m => ['recover', 'stagger', 'lost', 'match', 'rummage', 'held'].includes(m.state) || (m.state === 'windup' && m.kind === 'hug');
  /* the clearest way out: open floor, away from them, not into a corner and not out of the alley */
  const way = [0, 0]; function out() { let bs = -1e9; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = Math.sin(a), z = Math.cos(a), free = g.world.ray(p.x, 0.8, p.z, x, 0, z, 2.6), nx = p.x + x * 1.6, nz = p.z + z * 1.6; let s = Math.min(free, 2.2) * 1.4 - Math.abs(nx) * 0.5 - (nz < 19.7 || nz > 33.6 ? 6 : 0) - (g.world.lit(nx, 1.2, nz) > 0.3 ? 2.5 : 0); for (const m of live()) s += Math.min(2.6, Math.hypot(m.body.x - nx, m.body.z - nz)) * 1.2; if (s > bs) { bs = s; way[0] = x; way[1] = z; } } stick(way[0], way[1]); }
  /* the part any pair of hands does: notice an arm, go under it, hit what is open */
  function box(dt, wait) {
    for (const m of live()) { let s = seen.get(m); if (m.state !== 'windup') { if (s) seen.delete(m); continue; } if (!s || s.t0 > m.t) seen.set(m, s = { t0: 0, at: H.see + R.range(-1, 1) * H.vary, gone: R.next() < H.miss, wrong: R.next() < H.wrong, lead: 0.2 + R.range(-1, 1) * H.vary }); s.t0 = m.t; if (s.gone || s.done || m.t < s.at || dist(m) > m.K.reach + 0.8) continue;
      if (m.kind === 'hug') { if (m.t < m.T * 0.5) continue; s.done = 1; press('hit'); return true; } if (m.T - m.t > Math.max(0.1, s.lead)) continue; if (D.state && D.state !== 'punch') continue; s.done = 1; const b = m.body, k = (s.wrong ? -1 : 1) * m.arm; stick(-Math.cos(b.yaw) * k, Math.sin(b.yaw) * k); press('step'); T.hit = 0.16; return true; }
    if (D.state === 'hugged') { if ((T.tap -= dt) <= 0) { T.tap = 0.17; press('hit'); } return true; }
    if (D.state === 'hold') { const m = D.held, o = live().find(q => q !== m); if (D.t > H.think) { if (o && dist(o) < 2.6) to(o.body.x, o.body.z); else stick(p.x < 0 ? -1 : 1, 0.15); if (D.t > H.think + 0.12) press('hit'); } return true; }
    if ((T.hit -= dt) > 0) return D.state === 'step'; const m = near(); if (!m) return false; const d = dist(m); if (D.counter > 0 && D.owes && D.owes.state !== 'down') { const o = D.owes; to(o.body.x, o.body.z, dist(o) > 1.1 ? 0.6 : 0); if (dist(o) < 1.7) { press('hit'); T.hit = 0.22; } return true; }
    if (open(m) && d < 1.75) { to(m.body.x, m.body.z, d > 1 ? 0.5 : 0); press('hit'); T.hit = D.chain % 3 === 2 ? 0.5 : 0.23; return true; }
    if (m.blocks || (m.state === 'come' && d < 1.5 && (T.plan -= dt) <= 0)) { T.plan = 1.6 + R.next(); press('use'); T.hit = 0.3; return true; } if (wait) return false; to(m.body.x, m.body.z, d > 1.7 ? 0.5 : 0); return true;
  }
  /* in the dark: go quietly, come at whoever does not know, three, and away from where that noise was */
  function stalk(dt) {
    if (T.away > 0) { T.away -= dt; quiet(true); out(); return; }
    /* somebody is coming at the noise you made. Be somewhere else */
    for (const o of live()) if ((o.rush > 0 || (o.state === 'windup' && o.kind === 'blind')) && dist(o) < 2.3 && (!D.state || (D.state === 'punch' && D.landed)) && R.next() < (hands === 'clumsy' ? 0.1 : 0.3)) { out(); press('step'); T.away = 1; return; }
    if (live().some(m => (m.state === 'windup' && m.know) || m.state === 'come') || D.state === 'hugged' || D.state === 'hold' || D.counter > 0) { quiet(false); if (box(dt, true)) return; if (p.lit > 0.3) { home(); return; } }
    if (D.state) return; const L = live().filter(m => m.state === 'lost' || m.state === 'match' || m.state === 'stagger' || m.state === 'recover' || m.state === 'rummage').sort((a, b) => dist(a) - dist(b)), m = L[0]; if (!m) { quiet(true); stick(0, 0, 0); return; }
    /* somebody is winding up at a noise: let him */
    if (live().some(o => o.state === 'windup' && dist(o) < 2.1)) { quiet(true); out(); return; }
    const d = dist(m), b = m.body; if (d < 1.25) { press('hit'); if (!T.n) T.n = 0; T.n++; T.hit = 0; if (D.chain >= 2 || T.n > 40) { T.n = 0; } if (D.chain >= 3) T.away = 0.6; return; } quiet(true); to(b.x - Math.sin(b.yaw) * 0.6, b.z - Math.cos(b.yaw) * 0.6);
  }
  const B = {
    idler() {}, masher(dt) { const m = near(); if (!m) return; to(m.body.x, m.body.z, dist(m) > 1 ? 1 : 0); if ((T.tap -= dt) <= 0) { T.tap = 0.13; press('hit'); } }, boxer(dt) { box(dt); },
    lamp(dt) { const l = F.lamp(); if (l.level > 0.5 && !D.bottle && g.act.things().some(t => t.id === 'fight:bottle')) { home = () => {}; if (box(dt, true)) { if (D.state === 'hold' || D.state === 'step' || D.state === 'hugged' || D.counter > 0) return; } const t = g.act.things().find(q => q.id === 'fight:bottle'); to(t.pos.x, t.pos.z); if (Math.hypot(t.pos.x - p.x, t.pos.z - p.z) < 1.3) press('use'); return; } if (D.bottle && l.level > 0.5) { if (!D.state && !press('power')) return; if (!D.state) stick(0, 0, 0); return; } if (F.flying) return; home = () => {}; stalk(dt); },
    edge(dt) { home = () => { quiet(false); to(0.9, 20.9); }; if (p.lit > 0.3 && D.state !== 'hold' && D.state !== 'hugged' && !(D.counter > 0)) { box(dt, true) || home(); if (D.state === 'step') to(0.9, 20.9); return; } stalk(dt); },
    hider() { quiet(p.lit < 0.3); to(1.4, 20.8, p.lit > 0.3 || Math.abs(p.z - 20.8) > 0.6 ? 1 : 0); }
  }[kind];
  let t = 0; if (lamp !== undefined) g.world.setLamp('alley', lamp);
  for (; t < limit && F.on && !F.ending; t += 1 / 60) { if (down) { I.sim(down, 0); down = null; } if (F.down) { quiet(false); I.sim('move', [0, 0]); } else { if (p.lit < 0.3) dark += 1 / 60; B(1 / 60); } g.loop.step(1 / 60, false); }
  I.sim('move', [0, 0]); quiet(false); return { kind, hands, seed, done: !!F.ending, time: +F.time.toFixed(1), lost: Math.round(D.lost), falls: F.falls, dark: +(dark / Math.max(1, F.time)).toFixed(2), lampOn: g.world.lamp('alley') ? g.world.lamp('alley').level > 0.5 : null, last: F.ending && F.ending.m.id, ...n, errors: g.errors.length, S };
}
export function many(kind, hands, seeds = 20) { const L = []; for (let i = 1; i <= seeds; i++) { const r = play(kind, { seed: i, hands }); delete r.S; L.push(r); } const mean = k => L.reduce((s, r) => s + r[k], 0) / L.length, sorted = k => L.map(r => r[k]).sort((a, b) => a - b); return { kind, hands, L, mean, time: mean('time'), longest: sorted('time').at(-1), shortest: sorted('time')[0], lost: mean('lost'), falls: mean('falls'), done: L.every(r => r.done) }; }
