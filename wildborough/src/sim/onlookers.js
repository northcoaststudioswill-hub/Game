// Onlookers: residents out and about wander over to watch when you fly a kite, paint at an easel or build a
// sandcastle. They stand a few steps away (never in your camera's way), react with little bubbles, and when
// you finish they applaud and like you a touch more (once a day each). They drift off after a while.
import { makeBubble, setBubble } from './bubbles.js';

const MAX = 2, LOOK_R = 26, STAY = 45;
const MOODS = {
  kite: ['🪁', '👀', '😮', '✨'],
  paint: ['🎨', '👀', '🤔', '✨'],
  castle: ['🏰', '👀', '🐚', '✨'],
};

export class Onlookers {
  constructor(game) { this.game = game; this.w = []; this.scanT = 0; this.liked = {}; this.t = 0; this.cool = {}; }
  /** What the player is doing that's worth watching, and where to look. */
  show(p) {
    const P = this.game.pastimes; if (!P || !p || p.loc !== 'world') return null;
    const K = P.kites[p.slot]; if (K) return { kind: 'kite', x: p.pos.x, z: p.pos.z, lx: K.mesh.position.x, lz: K.mesh.position.z, key: 'k' + p.slot };
    const A = P.paint[p.slot]; if (A && A.phase === 'paint') return { kind: 'paint', x: A.ea.x, z: A.ea.z, lx: A.ea.x, lz: A.ea.z, key: 'p' + p.slot };
    const c = P.castles.find((q) => q.building && q.building.p === p); if (c) return { kind: 'castle', x: c.x, z: c.z, lx: c.x, lz: c.z, key: 'c' + c.i };
    return null;
  }
  free(n) {
    const g = this.game;
    return n.visible && n.loc === 'world' && !n.away && !n.companion && !n.eventDest && !n.talkingTo && !this.w.some((w) => w.n === n) && !((this.cool[n.id] || 0) > this.t) && !(g.npcs.rec(n.id).employer);
  }
  update(dt) {
    const g = this.game; this.scanT -= dt; this.t += dt;
    if (this.scanT <= 0) {
      this.scanT = 1.5;
      for (const p of g.players) {
        const S = this.show(p); if (!S) continue;
        const mine = this.w.filter((w) => w.key === S.key); if (mine.length >= MAX || Math.random() < 0.55) continue;
        const n = g.npcs.list.filter((q) => this.free(q) && Math.hypot(q.pos.x - S.x, q.pos.z - S.z) < LOOK_R).sort((a, b) => Math.hypot(a.pos.x - S.x, a.pos.z - S.z) - Math.hypot(b.pos.x - S.x, b.pos.z - S.z))[0];
        if (!n) continue;
        // stand off to one side of the player's view, not behind them (where the camera is)
        const side = mine.length ? -mine[0].side : Math.random() < 0.5 ? 1 : -1, a = p.yaw + side * (1.2 + Math.random() * 0.5), r = S.kind === 'kite' ? 4.5 : 3.4;
        let x = S.x + Math.sin(a) * r, z = S.z + Math.cos(a) * r;
        if (g.world.col.resolve({ x, z }, 0.4, g.world.height(x, z), 1.5, 'world')) continue;
        const w = { n, p, key: S.key, kind: S.kind, side, t: 0, at: 0, bT: 1 + Math.random() * 2, bub: makeBubble(0.6) };
        w.bub.position.set(0, 2.35, 0); n.ch.root.add(w.bub);
        n.eventDest = { x, z, loc: 'world', faceYaw: Math.atan2(S.lx - x, S.lz - z) }; n.dest = n.eventDest; n.wpt = null;
        this.w.push(w);
      }
    }
    for (const w of this.w) {
      const S = this.show(w.p), n = w.n; w.t += dt;
      if (!S || S.key !== w.key || w.t > STAY || n.talkingTo) { this.release(w, !S || S.key !== w.key); continue; }
      const at = Math.hypot(n.pos.x - n.eventDest.x, n.pos.z - n.eventDest.z) < 1.2;
      if (!at) continue;
      w.at += dt; n.eventDest.faceYaw = Math.atan2(S.lx - n.pos.x, S.lz - n.pos.z);
      w.bT -= dt;
      if (w.bT <= 0) { w.bT = 3 + Math.random() * 3; const m = MOODS[w.kind]; setBubble(w.bub, m[Math.floor(Math.random() * m.length)]); w.bubT = 1.6; if (!n.anim.action && Math.random() < 0.5) n.anim.play(Math.random() < 0.5 ? 'nod' : 'think', 1.4); }
      if (w.bubT > 0) { w.bubT -= dt; if (w.bubT <= 0) setBubble(w.bub, null); }
    }
    this.w = this.w.filter((w) => !w.gone);
  }
  /** The show's over: applaud if they saw a good chunk of it, then go back to their day. */
  release(w, finished) {
    const g = this.game, n = w.n; w.gone = true; this.cool[n.id] = this.t + 90; // seen enough for now
    setBubble(w.bub, null); if (w.bub.parent) w.bub.parent.remove(w.bub);
    if (finished && w.at > 4) {
      try { n.anim.play('celebrate', 1.4); n.ch.face.expression = 'happy'; n.exprT = 1.8; } catch (e) { /* no anim */ }
      const day = g.state.day, k = `${n.id}:${w.p.slot}`;
      if (this.liked[k] !== day) { this.liked[k] = day; g.npcs.befriend(n.id, w.p.slot, 0.3); g.toast(w.p, `👏 ${n.def.name.replace(/"[^"]*" /, '').replace(/^(Mayor|Professor|Dr\.?) /, '').split(' ')[0]} enjoyed watching${w.kind === 'kite' ? ' your kite' : w.kind === 'paint' ? ' you paint' : ' you build'}.`); }
    }
    const later = () => { if (n.eventDest) { n.eventDest = null; g.npcs.resume(n); } };
    if (finished && w.at > 4) setTimeout(later, 1500); else later();
  }
}
