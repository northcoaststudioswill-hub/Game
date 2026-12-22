// The shops' day. At opening the sign on the door turns round, the blinds go up, the chalkboard comes out and the counter fills; it sells
// down through the morning, there's a fresh lot after lunch, and at closing it all goes in again. The fronts themselves: gen/shopfront.js.
import { SHOPS, shopParts, chalk } from '../gen/shopfront.js';
import { bakeStatic } from '../gen/geo.js';

const hyp = Math.hypot, NOON = 12.5;
export class Shops {
  constructor(game) {
    this.game = game; this.list = []; this.t = 0;
    for (const id of Object.keys(SHOPS)) {
      const b = game.world.buildings[id]; if (!b) continue; const c = { ...b.def.cfg }, dz = c.d / 2, P = shopParts(id, c, dz), co = Math.cos(b.def.rot), s = Math.sin(b.def.rot), at = (lx, lz) => ({ x: b.def.x + lx * co + lz * s, z: b.def.z - lx * s + lz * co });
      P.root.position.set(b.def.x, b.y, b.def.z); P.root.rotation.y = b.def.rot; for (const L of [...P.lots.am, ...P.lots.pm, ...P.blinds]) bakeStatic(L); game.scene.add(P.root); const q = at(...P.boardAt), col = game.world.col.add({ type: 'circle', x: q.x, z: q.z, r: 0.3, y0: b.y - 1, y1: b.y + 1.05, noCam: true });
      const o = { id, b, P, col, q, open: null, turn: 0, blind: 1, day: -1 }; this.list.push(o);
      game.interactions.add({ id: 'board_' + id, pos: { x: q.x, y: b.y, z: q.z }, r: 1.5, prio: 0.05, label: (p) => (o.open && p.mode === 'foot' ? '🖍️ Read the board' : null), act: (p) => { const [h, t] = this.today(id); game.toast(p, `🖍️ ${b.def.name}: “${h}. ${t}”`); } });
    }
  }
  today(id) { const B = SHOPS[id].board; return B[(this.game.state.day + id.length * 3) % B.length]; }
  hours(o) { const it = this.game.interiors.list[o.b.def.interior]; return !it || it.always || it.def.house || !it.open ? [7, 22] : it.open; }
  isOpen(o) { const h = this.game.state.hour, [a, z] = this.hours(o); return h >= a && h < z; }
  /** How many of the three lots are left on the counter, and which: morning's or afternoon's. */
  stock(o) { const h = this.game.state.hour, [a, z] = this.hours(o); if (!this.isOpen(o)) return ['am', 0]; const pm = h >= NOON, [s, e] = pm ? [NOON, z] : [a, NOON], f = (h - s) / Math.max(0.5, e - s); return [pm ? 'pm' : 'am', f < 0.4 ? 3 : f < 0.72 ? 2 : f < 0.94 ? 1 : 0]; }
  update(dt) {
    const g = this.game; this.t -= dt; const tick = this.t <= 0; if (tick) this.t = 0.4; const eyes = g.players.filter((p) => p && p.loc === 'world');
    for (const o of this.list) {
      const P = o.P; if (tick) {
        o.near = !g.started || eyes.some((p) => hyp(p.pos.x - o.b.def.x, p.pos.z - o.b.def.z) < 52); P.root.visible = o.near; const open = this.isOpen(o); if (open !== o.open) { const first = o.open === null; o.open = open; o.col.enabled = open; P.board.visible = open; if (first) { o.turn = open ? 0 : Math.PI; o.blind = open ? 0.1 : 1; } else if (g.started && eyes.some((p) => hyp(p.pos.x - o.q.x, p.pos.z - o.q.z) < 14)) g.audio.sfx('door', { x: o.q.x, y: o.b.y, z: o.q.z }); }
        if (!o.near) continue; if (o.day !== g.state.day) { o.day = g.state.day; chalk(P.chalk, this.today(o.id)); } const [k, n] = this.stock(o); for (const w of ['am', 'pm']) P.lots[w].forEach((L, i) => { L.visible = w === k && i < n; });
      }
      if (!o.near) continue; const T = o.open ? 0 : Math.PI, B = o.open ? 0.1 : 1, e = Math.min(1, dt * 2.6); o.turn += (T - o.turn) * e; o.blind += (B - o.blind) * Math.min(1, dt * 1.8); P.sign.rotation.y = o.turn; P.sign.rotation.z = Math.sin(o.turn * 3) * 0.06; for (const q of P.blinds) q.scale.y = o.blind;
    }
  }
}
