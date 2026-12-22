// Raising day: when a town project is fully funded, it isn't just built overnight any more. The morning after, a
// work yard goes up in front of the Town Hall noticeboard, residents with a free morning wander over with hammers,
// and anyone can lend a hand. Working side by side with your partner gets it done faster. When the last piece goes in,
// everyone cheers and the project appears in town. If you're busy elsewhere the residents finish it by evening anyway.
import { createProp } from '../gen/props.js';
import { holdProp } from '../gen/character.js';
import { PROJECTS } from './projects.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const BX = 9, BZ = -25, END = 18, SESSION = 4;
const CHEERS = ['Hooray!', 'We did it!', 'Look at that!', 'Three cheers!', 'Ha! Beautiful!', 'All together now!'];
const WORK = ['Hold that steady…', 'Pass the nails!', 'A bit to the left.', 'Nearly there!', 'Mind your thumbs!', 'Measure twice…'];

export class Raising {
  constructor(game) { this.game = game; this.site = null; this.t = 0; this.chatT = 6; }
  get R() { return this.game.state.raising || null; }
  /** Called by the projects on the morning a funded project is due. Returns true if it gets a raising day. */
  start(id) {
    const g = this.game, st = g.state;
    if (st.hour >= END - 1 || !PROJECTS[id]) return false;
    const R = this.R; if (R && !R.done && R.day === st.day && R.id !== id) return false; // one raising a day; a second project just goes up overnight
    st.raising = { id, day: st.day, prog: 0, by: [0, 0], helpers: [], hour: st.hour, done: false, told: false };
    this.open(); this.tell();
    return true;
  }
  /** The morning call-out (raisings start at midnight; nobody hears about it until the town wakes up). */
  tell() {
    const g = this.game, R = this.R; if (!R || R.told || g.state.hour < 6) return;
    R.told = true; const P = PROJECTS[R.id];
    g.banner(null, `🔨 Raising day: ${P.name}`, 'Come to the Town Hall noticeboard and lend a hand. Working together is faster.');
    if (g.chronicle) g.chronicle.note('🔨', `Raising day for the ${P.name}.`);
  }
  /** On load: pick a raising day back up if it was under way today. */
  resume(id) {
    const R = this.R, g = this.game;
    if (!R || R.id !== id || R.done || R.day !== g.state.day || g.state.hour >= END) return false;
    this.open(); return true;
  }
  /** Find open ground in front of the noticeboard for the work yard. */
  ground() {
    const g = this.game, W = g.world, col = W.col, fx = Math.sin(-0.15), fz = Math.cos(-0.15);
    for (const d of [6, 8, 10, 5, 12]) for (const side of [0, -2, 2, -4, 4]) {
      const x = BX + fx * d + fz * side, z = BZ + fz * d - fx * side;
      if (W.terrain && W.terrain.isRoad && W.terrain.isRoad(x, z)) continue;
      if (col.near(x, z, 3.2, 'world').some((c) => !c.cover)) continue;
      return { x, z };
    }
    return { x: BX + fx * 6, z: BZ + fz * 6 };
  }
  open() {
    const g = this.game; if (this.site) return;
    const c = this.ground(), H = g.world.height, yaw = Math.atan2(BX - c.x, BZ - c.z);
    const objs = [], add = (type, x, z, rot, cfg) => { const o = createProp(type, cfg || {}); o.position.set(x, H(x, z) - 0.03, z); o.rotation.y = rot; g.scene.add(o); objs.push(o); return o; };
    const cs = Math.cos(yaw), sn = Math.sin(yaw), at = (lx, lz) => [c.x + lx * cs + lz * sn, c.z - lx * sn + lz * cs];
    const benches = [[-1.6, 0], [1.6, 0]].map(([lx, lz]) => { const [x, z] = at(lx, lz); add('workbench', x, z, yaw + Math.PI); return { x, z }; });
    for (const [lx, lz] of [[-2.6, 1.4], [-2.0, 1.9], [2.7, 1.5]]) { const [x, z] = at(lx, lz); add('crate', x, z, yaw + Math.random()); }
    { const [x, z] = at(0, 1.8); add('barrel', x, z, 0); }
    const cols = benches.map((b) => g.world.col.add({ type: 'box', x: b.x, z: b.z, hx: 1.1, hz: 0.5, rot: yaw, y0: H(b.x, b.z) - 1, y1: H(b.x, b.z) + 1 }));
    // three work spots: in front of each bench, and one at the timber pile
    const spots = [[-1.6, -1.0], [1.6, -1.0], [0, 2.6]].map(([lx, lz], i) => { const [x, z] = at(lx, lz); const [tx, tz] = i < 2 ? [benches[i].x, benches[i].z] : at(0, 1.8); return { i, x, z, yaw: Math.atan2(tx - x, tz - z) }; });
    // residents work round the edges
    const ring = [[-3.4, -0.6], [3.4, -0.6], [-1.0, 3.4], [1.4, 3.6], [-3.6, 2.2], [3.6, 2.4]].map(([lx, lz]) => { const [x, z] = at(lx, lz); return { x, z, yaw: Math.atan2(c.x - x, c.z - z), n: null }; });
    this.site = { c, objs, cols, spots, ring };
    for (const s of spots) g.interactions.add({ id: 'raise_' + s.i, pos: { x: s.x, y: H(s.x, s.z), z: s.z }, r: 1.6, prio: 0.8, noAnim: true,
      label: (p) => (this.R && !this.R.done && !p.raise ? `🔨 Help raise the ${PROJECTS[this.R.id].name} · ${Math.floor(this.R.prog)}%` : null), act: (p) => this.work(p, s) });
  }
  close() {
    const g = this.game, S = this.site; if (!S) return;
    for (const o of S.objs) if (o.parent) o.parent.remove(o);
    for (const c of S.cols) g.world.col.remove(c);
    for (const s of S.spots) g.interactions.remove('raise_' + s.i);
    for (const r of S.ring) if (r.n) this.letGo(r.n);
    for (const p of g.players) if (p) p.raise = null;
    this.site = null;
  }
  letGo(n) {
    if (n.raiseHammer && n.ch.held === n.raiseHammer) holdProp(n.ch, null);
    n.raiseHammer = null; n.raising = null;
    if (this.game.lives) this.game.lives.release(n, 'raise');
  }
  work(p, s) {
    const g = this.game, R = this.R; if (!R || R.done || p.mode !== 'foot' || p.carry) return;
    if (g.emotes) g.emotes.stop(p);
    p.pos.x = s.x; p.pos.z = s.z; p.vel.set(0, 0, 0); p.yaw = s.yaw;
    p.raise = { s, t: SESSION };
    p.holdFor('hammer', SESSION + 0.2); p.anim.play('hammer', SESSION); g.audio.sfx('build', p.pos);
  }
  /** Both players hammering at once. */
  together() { const ps = this.game.players.filter((p) => p && p.raise); return ps.length === 2; }
  finish(early) {
    const g = this.game, R = this.R, S = this.site; if (!R || R.done) return;
    R.done = true; R.prog = 100;
    const P = PROJECTS[R.id], helped = g.players.filter((p) => p && R.by[p.slot] > 0);
    const crew = S ? S.ring.filter((r) => r.n).map((r) => r.n) : [];
    if (g.projects) { g.projects.build(R.id); }
    if (helped.length) {
      g.banner(null, `🎉 ${P.name} is up!`, helped.length > 1 ? 'You raised it together, with half the town helping.' : `${helped[0].name} helped raise it, with half the town lending a hand.`);
      g.audio.sfx('goal'); g.toast(null, `${P.icon} ${P.perk}`, 'big');
      for (const n of crew) { n.anim.play('celebrate', 1.6); n.ch.face.expression = 'laugh'; n.exprT = 2; if (g.lives) g.lives.bubble(n, '🎉', 2.5); if (g.reactions && Math.random() < 0.6) g.reactions.say(n, pick(CHEERS), 2.4); for (const p of helped) g.npcs.befriend(n.id, p.slot, 0.3); }
      for (const p of helped) { p.anim.play('celebrate', 1.6); p.rec.journal.unshift({ day: g.state.day, text: `Helped raise the ${P.name}.` }); if (g.skills) g.skills.gain(p, 'builder', 3); }
      if (helped.length > 1 && g.together) g.together.grow(90);
      g.npcs.rememberAll(`we all raised the ${P.name} together – ${helped.map((p) => p.name).join(' and ')} worked hardest`, () => Math.random() < 0.5);
      if (g.standing) g.standing.add(6, `helping raise the ${P.name}`);
      if (g.chronicle) g.chronicle.note(P.icon, `${helped.map((p) => p.name).join(' and ')} helped raise the ${P.name}.`, true);
    } else {
      g.toast(null, `🎉 Town project complete: ${P.name}! The residents finished it themselves. ${P.perk}`, 'big');
    }
    this.closeT = early ? 0.1 : 6;
  }
  update(dt) {
    const g = this.game, R = this.R; this.t += dt;
    if (this.closeT !== undefined) { this.closeT -= dt; if (this.closeT <= 0) { this.closeT = undefined; this.close(); } }
    if (!R || R.done || !this.site) return;
    const st = g.state;
    if (st.day !== R.day || st.hour >= END) { this.finish(true); return; }
    // residents' steady work, by the clock
    if (!R.told) this.tell();
    const h0 = Math.max(R.hour, 7), dh = Math.max(0, st.hour - h0); R.hour = st.hour;
    const crew = this.site.ring.filter((r) => r.n && r.n.raising && r.n.raising.at);
    R.prog += dh * (2 + crew.length * 1.6);
    // players' sessions
    const two = this.together();
    for (const p of g.players) {
      if (!p || !p.raise) continue;
      const s = p.raise.s;
      if (Math.hypot(p.pos.x - s.x, p.pos.z - s.z) > 1.4 || p.mode !== 'foot' || p.dialog) { p.raise = null; continue; }
      p.holdFor('hammer', 0.3); p.anim.keep('hammer', 0.3); p.yaw = s.yaw;
      const rate = 1.25 * (two ? 1.4 : 1);
      R.prog += rate * dt; R.by[p.slot] += rate * dt;
      p.raise.t -= dt;
      if (p.raise.t <= 0) {
        p.raise = null;
        g.toast(p, `🔨 ${PROJECTS[R.id].name} · ${Math.floor(Math.min(100, R.prog))}%${two ? ' · working together, faster!' : ''}`);
      }
    }
    if (R.prog >= 100) { this.finish(false); return; }
    // gather a crew
    this.scanT = (this.scanT || 0) - dt;
    if (this.scanT <= 0 && g.lives) {
      this.scanT = 3;
      const slot = this.site.ring.find((r) => !r.n);
      if (slot) {
        const n = g.npcs.list.find((n) => g.lives.free(n) && !n.raising && !n.evening && Math.hypot(n.pos.x - this.site.c.x, n.pos.z - this.site.c.z) < 120);
        if (n) { slot.n = n; n.raising = { slot, at: false }; g.lives.send(n, slot.x, slot.z, slot.yaw, 'raise'); }
      }
    }
    for (const r of this.site.ring) {
      const n = r.n; if (!n) continue;
      if (!n.raising || !n.eventDest || !n.eventDest.raise) { if (n.raising) this.letGo(n); r.n = null; continue; }
      if (!n.raising.at && Math.hypot(n.pos.x - r.x, n.pos.z - r.z) < 0.8) {
        n.raising.at = true;
        if (!n.ch.held) { const o = createProp('hammer'); holdProp(n.ch, o, 'R'); n.raiseHammer = o; }
        if (!R.helpers.includes(n.id)) R.helpers.push(n.id);
      }
      if (n.raising.at && n.lod === 0) { n.yaw = r.yaw; if (!n.talkingTo) n.anim.keep('hammer', 0.4); }
    }
    this.chatT -= dt;
    if (this.chatT <= 0) {
      this.chatT = 7 + Math.random() * 6;
      const near = g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - this.site.c.x, p.pos.z - this.site.c.z) < 25);
      const who = this.site.ring.filter((r) => r.n && r.n.raising && r.n.raising.at).map((r) => r.n);
      if (near && who.length && g.reactions) g.reactions.say(pick(who), pick(WORK), 2.6);
    }
  }
  rows() {
    const R = this.R; if (!R || R.done || R.day !== this.game.state.day) return [];
    const P = PROJECTS[R.id];
    return [{ head: 'Raising day', label: `🔨 ${P.name} · ${Math.floor(R.prog)}%`, bar: R.prog / 100, sub: 'At the Town Hall noticeboard. Lend a hand; working together is faster. The residents finish by 6 pm either way.' }];
  }
}
