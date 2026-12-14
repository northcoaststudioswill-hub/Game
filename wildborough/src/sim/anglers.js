// Fishing side by side. Cast within a stone's throw of each other and the fish come quicker (they like company).
// Land a catch within half a minute of each other for a double catch; the first time each day you fish together a
// while, you get a quiet moment out of it and grow a little closer. Every day there's a friendly catch-off: the most
// valuable fish each of you lands, announced at dusk. Residents nearby call out when you land one.
import { ITEMS } from '../data/items.js';

const NEAR = 14, DOUBLE = 30;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const QUIET = ['The lines bob in time. Neither of you says a word.', 'A heron lands down the shore and watches you both.', 'Somebody hums. The other joins in, badly.', 'The water slaps the posts. Time goes slow.'];
const CHEER = ['Nice one!', 'Ooh, look at that!', 'Now that\'s a fish.', 'Beginner\'s luck!', 'Supper sorted!'];

export class Anglers {
  constructor(game) {
    this.game = game; this.t = 0; this.last = {}; this.sideT = 0;
    game.bus.on('fishCaught', (e) => this.caught(e.p, e.id));
  }
  get D() { const st = this.game.state, d = st.anglers || (st.anglers = { day: -1, best: {}, quiet: -1, told: -1 }); if (d.day !== st.day) { d.day = st.day; d.best = {}; } return d; }
  buddy(p) { const q = this.game.partnerOf(p); return q && q.fishing && q.loc === p.loc && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < NEAR ? q : null; }
  /** Called as a line goes in: a partner fishing close by shortens the wait. */
  waitMul(p) { const q = this.game.partnerOf(p); return q && q.fishing && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < NEAR ? 0.7 : 1; }
  caught(p, id) {
    const g = this.game, D = this.D, q = g.partnerOf(p), v = (ITEMS[id] && ITEMS[id].value) || 0;
    const prev = D.best[p.slot]; if (!prev || v > prev.v) D.best[p.slot] = { id, v };
    this.last[p.slot] = this.t;
    const close = q && q.loc === p.loc && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < NEAR;
    if (close && this.last[q.slot] !== undefined && this.t - this.last[q.slot] < DOUBLE && this.last[q.slot] !== this.t) {
      this.last[q.slot] = -999; this.last[p.slot] = -999; // one double per pair of catches
      g.addFunds(15); g.audio.sfx('cheer', p.pos); // the toast below already says +◈15, so no second money toast
      g.toast(null, `🎣 Double catch! ${q.name} and ${p.name} both landed one. +◈15`);
      if (g.skills) { g.skills.gain(p, 'angler', 1); g.skills.gain(q, 'angler', 1); }
    }
    // somebody watching calls out
    const n = g.npcs.list.find((r) => r.visible && r.loc === p.loc && r.lod === 0 && !r.talkingTo && Math.hypot(r.pos.x - p.pos.x, r.pos.z - p.pos.z) < 10);
    if (n && Math.random() < 0.35 && g.reactions) { g.reactions.say(n, pick(CHEER), 2.5); g.npcs.befriend(n.id, p.slot, 0.03); if (g.lives) g.lives.bubble(n, '🎣', 2); }
  }
  update(dt) {
    const g = this.game; if (!g.started) return; this.t += dt;
    const [a, b] = g.players; const D = this.D, st = g.state;
    // fishing together a while: a moment, once a day
    if (a && b && a.fishing && b.fishing && Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < NEAR) {
      this.sideT += dt;
      if (this.sideT > 40 && D.quiet !== st.day) { D.quiet = st.day; g.caption(null, `🎣 ${pick(QUIET)}`); if (g.together) g.together.grow(25); }
    } else this.sideT = Math.max(0, this.sideT - dt * 0.5);
    // the catch-off, announced at dusk when you both caught something today
    if (a && b && st.hour >= 19 && D.told !== st.day && D.best[a.slot] && D.best[b.slot]) {
      D.told = st.day; const A = D.best[a.slot], B = D.best[b.slot];
      const line = A.v === B.v ? `🎣 Today's catch-off is a tie: ${ITEMS[A.id].name} each.` : A.v > B.v ? `🎣 ${a.name} wins today's catch-off with a ${ITEMS[A.id].name}. ${b.name}'s best: ${ITEMS[B.id].name}.` : `🎣 ${b.name} wins today's catch-off with a ${ITEMS[B.id].name}. ${a.name}'s best: ${ITEMS[A.id].name}.`;
      g.toast(null, line);
    }
  }
  rows() {
    const g = this.game, D = this.D, [a, b] = g.players; if (!a || !b || (!D.best[a.slot] && !D.best[b.slot])) return [];
    const s = (p) => (D.best[p.slot] ? ITEMS[D.best[p.slot].id].name : 'nothing yet');
    return [{ label: `🎣 Today's catch-off: ${a.name} ${s(a)} · ${b.name} ${s(b)}`, sub: 'The most valuable fish each of you lands. Announced at dusk. Fish side by side and they bite quicker.' }];
  }
}
