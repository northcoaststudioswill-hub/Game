// Borrowing residents for the afternoon: people who race or play are lent out by the timetable (n.away), driven by whoever
// borrowed them, and handed back where they stand. Crowd is everyone who came to watch.
import { holdProp, setFar } from '../gen/character.js';

const rnd = (a, b) => a + Math.random() * (b - a);
/** Could this resident come and play? Not if they're with you, talking, at a party, or needed at a fair. */
/** They asked you themselves: they'll be there whatever else was on, unless they really can't. */
export function keen(g, n) { return !!n && !n.away && !n.companion && !n.talkingTo && !(n.inside && g.players.some((p) => p && p.loc === n.loc)); }
export function free(g, n, watch = false) {
  if (n.away || n.companion || n.talkingTo || (n.eventDest && !n.beach) || g.npcs.rec(n.id).employer) return false; // (someone on the beach will get up for a game)
  if (n.inside && g.players.some((p) => p && p.loc === n.loc)) return false;
  if (g.gatherings && g.gatherings.busy(n)) return false;
  return !watch || (n.visible && n.loc === 'world' && !(n.entry && n.entry[2] === 'work' && Math.random() < 0.4));
}
function drop(g, n) {
  if (n.job && g.workdays) g.workdays.end(n, false); if (n.umb) g.npcs.umbrella(n, false);
  n.eventDest = null; n.greet = null; n.chore = null; n.inside = null; n.insideSeat = null; n.insideRole = null; n.insideSlot = null; n.chatWith = null; n.poi = null; n.errand = null; n.loc = 'world'; n.speed = 0;
}
export function borrow(g, n) { drop(g, n); n.away = true; n.borrowed = true; n.anim.stopAction && n.anim.stopAction(); setFar(n.ch, false); return n; }
/** Our borrowed resident's body, this frame (npcs.update hides everyone who's away, and runs before us). */
export function show(n, on = true) { n.ch.root.visible = on; }
export function giveBack(g, n, x, z) {
  if (!n.borrowed) return; holdProp(n.ch, null); n.borrowed = false; n.away = false; n.loc = 'world'; n.visible = true; n.speed = 0; n.way = null; n.detour = null;
  const q = { x, z, y: 0 }; g.world.col.resolve(q, 0.4, g.world.height(x, z), 1.7, 'world'); n.pos.set(q.x, g.groundAt(q.x, q.z, 60, 'world'), q.z);
  n.ch.root.rotation.set(0, n.yaw, 0); n.ch.root.position.copy(n.pos); g.npcs.resume(n);
}

export class Crowd {
  /** spots: [{x, z}] in order of how good they are. focus(n): what they're watching, as {x, z, hot}. */
  constructor(g, spots, focus, max = 6) {
    this.g = g; this.focus = focus; this.list = []; const W = g.world, H = W.height;
    const ok = spots.filter((s) => { const y = H(s.x, s.z); return y > 0.4 && !W.col.resolve({ x: s.x, z: s.z }, 0.45, y, 1.7, 'world'); });
    const c = ok[0]; if (!c) return; const who = g.npcs.list.filter((n) => free(g, n, true)).sort((a, b) => Math.hypot(a.pos.x - c.x, a.pos.z - c.z) - Math.hypot(b.pos.x - c.x, b.pos.z - c.z)).slice(0, max);
    who.forEach((n, i) => { const s = ok[i]; if (!s) return; drop(g, n); n.pos.set(s.x, H(s.x, s.z), s.z); n.eventDest = { x: s.x, z: s.z, loc: 'world', faceYaw: 0, crowd: true }; n.dest = n.eventDest; n.wpt = null; n.way = null; const f = focus(n); if (f) n.yaw = Math.atan2(f.x - s.x, f.z - s.z); this.list.push({ n, t: rnd(0, 2) }); });
  }
  update(dt) {
    for (const w of this.list) {
      const n = w.n; if (!n.eventDest || !n.eventDest.crowd) continue; const f = this.focus(n); w.t -= dt; if (!f) continue; n.eventDest.faceYaw = Math.atan2(f.x - n.pos.x, f.z - n.pos.z);
      if (f.hot && w.t <= 0 && n.lod === 0) { w.t = rnd(2, 4); this.cheer(n, 1); }
    }
  }
  cheer(n, k = 1) { if (n.anim.action) return; const r = Math.random(); n.anim.play(r < 0.45 ? 'clap' : r < 0.75 ? 'celebrate' : 'wave', rnd(1.2, 2) * k); n.ch.face.expression = 'happy'; n.exprT = 2; }
  all() { for (const w of this.list) if (w.n.lod === 0) { w.t = rnd(2, 4); this.cheer(w.n, 1.3); } }
  release() { for (const w of this.list) if (w.n.eventDest && w.n.eventDest.crowd) { w.n.eventDest = null; if (!w.n.away) this.g.npcs.resume(w.n); } this.list = []; }
}
