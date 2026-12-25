/**
 * The page of lives: each one a thread from the first day to its last, leaving an earlier thread at the first thing that
 * went differently. Knots are turning points; a ring is somebody lost; a loose end with nothing on it is a way it hasn't
 * gone yet. Up and down go through the lives; the words below are the chosen one's.
 */
import { LOOSE, TURNS, SIDES, FACTS } from './facts.js';
import { CAST } from '../cast.js';

const esc = (s) => String(s).replace(/</g, '&lt;');

export class LivesPage {
  constructor(G) { this.G = G; this.at = null; }
  get list() {
    const L = this.G.loop, S = this.G.campaign.S, now = { life: L.life, side: S.side || null, ending: null, title: `Day ${this.G.day}`, day: this.G.day, turns: L.turnsNow(), lost: this.G.events.stopped.map((e) => ({ k: Object.keys(CAST).find((k) => CAST[k].id === e.id), day: e.day, still: e.still })), now: true };
    return [...L.lives, now];
  }
  settle() { const n = this.list.length; if (this.at === null || this.at >= n) this.at = n - 1; return this.list; }
  step(d) { const n = this.list.length; const a = Math.max(0, Math.min(n - 1, (this.at ?? n - 1) + d)); if (a === this.at) return false; this.at = a; return true; }

  /** The last few lives as threads, W by whatever they need, in pixels; r: one rem. The one that is chosen is white; where she is now is hers. */
  draw(W, r, most = 6) {
    const all0 = this.settle(), all = all0.slice(-most), off = all0.length - all.length, X0 = 0.6 * r, X1 = W - 0.8 * r, rowH = 5.6 * r, top = 5.8 * r, H = top + rowH * all.length - 1.6 * r, x = (d) => X0 + (X1 - X0) * (Math.min(100, d) - 1) / 99, y = (i) => top + rowH * i, out = [], n1 = (v) => v.toFixed(1);
    for (let d = 1; d <= 100; d += d === 1 ? 4 : 5) { const big = d === 1 || d % 20 === 0; out.push(`<path d="M${n1(x(d))} ${n1(1.7 * r)}v${n1(big ? 0.9 * r : 0.5 * r)}" stroke-opacity="${big ? 0.8 : 0.35}" stroke-width="1.2"/>`); if (big) out.push(`<text x="${n1(x(d))}" y="${n1(1.1 * r)}" class="d" text-anchor="${d === 1 ? 'start' : d === 100 ? 'end' : 'middle'}">${d}</text>`); }
    const way = [], val = (l) => new Map(l.turns.filter((t) => t.v).map((t) => [t.id, t]));
    all.forEach((l, i) => {
      // which earlier thread it runs along longest, and where it leaves it
      const mine = val(l); let from = -1, leave = 1; for (let j = 0; j < i; j++) { const o = val(all[j]); let d = Math.min(l.day, all[j].day); for (const [id, t] of mine) if (o.has(id) && o.get(id).v !== t.v) d = Math.min(d, t.day, o.get(id).day); for (const [id, t] of o) if (!mine.has(id) && t.day < l.day) d = Math.min(d, t.day); for (const [id, t] of mine) if (!o.has(id) && t.day < all[j].day) d = Math.min(d, t.day); if (d >= leave) { leave = d; from = j; } }
      while (from >= 0 && way[from].from >= 0 && way[from].leave >= leave) from = way[from].from; way.push({ from, leave }); // (that one was still running along another)
      const sel = i + off === this.at, yy = y(i), end = x(l.day), o = sel ? 1 : 0.5; let p;
      if (from < 0) p = `M${n1(x(1))} ${n1(yy)}H${n1(end)}`; else { const k = 2.6 * r, a = Math.max(x(1), x(leave) - k), y0 = y(from); p = `M${n1(a)} ${n1(y0)}C${n1(a + k * 0.8)} ${n1(y0)} ${n1(a + k * 0.3)} ${n1(yy)} ${n1(a + k * 1.3)} ${n1(yy)}H${n1(Math.max(end, a + k * 1.35))}`; }
      const g = [`<path d="${p}" stroke-width="${sel ? 2.4 : 1.6}"/>`], pos = l.turns.filter((t) => from < 0 || t.day >= leave || !t.v); let lastX = -99, up = false;
      for (const t of pos) {
        const px = Math.min(x(t.day), end); up = px - lastX < 0.7 * r ? !up : false; lastX = px; const n = t.v && TURNS[t.id] && sel ? this.G.loop.unseen(t.id) : 0; // a loose end is a way it hasn't gone yet
        for (let q = 0; q < Math.min(2, n); q++) { const s = q ? 1 : -1; g.push(`<path d="M${n1(px)} ${n1(yy)}c${n1(0.7 * r)} 0 ${n1(0.7 * r)} ${n1(s * 1.1 * r)} ${n1(1.6 * r)} ${n1(s * 1.2 * r)}" stroke-width="1.2" stroke-dasharray="1 4"/>`); }
        g.push(`<circle cx="${n1(px)}" cy="${n1(yy)}" r="${sel ? 3.6 : 2.6}" fill="#fff" stroke="none"/>`);
      }
      for (const q of l.lost.slice(0, 9)) { const px = Math.min(x(q.day), end); g.push(`<circle cx="${n1(px)}" cy="${n1(yy + 0.95 * r)}" r="3.4" fill="${q.still ? '#ffffff90' : 'none'}" stroke-width="1.2"/>`); } // somebody lost: a ring under the thread
      const tail = l.now ? `<circle cx="${n1(end)}" cy="${n1(yy)}" r="${n1(0.95 * r)}" fill="#ff7d6140" stroke="none"/><circle cx="${n1(end)}" cy="${n1(yy)}" r="${n1(0.5 * r)}" fill="var(--you)" stroke="#fff" stroke-width="2"/>` : `<path d="M${n1(end)} ${n1(yy - 0.55 * r)}v${n1(1.1 * r)}" stroke-width="2"/>`, name = l.now ? `Life ${l.life}, now` : esc(l.title);
      out.push(`<g class="life" data-life="${i + off}" opacity="${o}"><rect x="0" y="${n1(yy - 3.1 * r)}" width="${W}" height="${n1(rowH)}" fill="#fff" fill-opacity="0" stroke="none"/>${g.join('')}${tail}<text x="${n1(end > W * 0.62 ? W : end + 1.6 * r)}" y="${n1(end > W * 0.62 ? yy - 1.3 * r : yy + 0.5 * r)}" class="t" text-anchor="${end > W * 0.62 ? 'end' : 'start'}">${name}</text></g>`);
    });
    return `<svg width="${W}" height="${n1(H)}" viewBox="0 0 ${W} ${n1(H)}" fill="none" stroke="#fff" stroke-linecap="round" role="img" aria-label="Lives so far">${out.join('')}</svg>`;
  }
  /** What became of one of them: { title, sub, turns: [[day, text, more]], lost } */
  words(l) {
    const L = this.G.loop, name = (k) => CAST[k]?.name || 'Somebody', side = SIDES[l.side || 'none'][0];
    return { loose: this.loose(l), title: l.now ? `Life ${l.life}` : l.title, sub: `${l.now ? `Day ${l.day}` : l.day < 100 ? `Ended on day ${l.day}` : 'A hundred days'}, ${side}`, lost: l.lost.map((q) => `${name(q.k)}${q.still ? ', to the Stillness' : ''}, day ${q.day}`),
      turns: l.turns.map((t) => { const n = t.v ? L.unseen(t.id) : 0; return [t.day, esc(t.what ? `${t.what}: ${t.text}` : /^[a-z]/.test(t.text) ? `You ${t.text}` : t.text) + '.', n ? (n === 1 ? 'It could have gone another way.' : 'It could have gone other ways.') : '']; }) };
  }
  /** A loose end of a life that’s over: one for each, and never one she has followed since. */
  loose(l) {
    if (l.now || l.day < 100) return ''; const L = this.G.loop, seen = new Set(L.lives.map((q) => q.ending)), l2 = LOOSE.filter(([id, s]) => !seen.has(id) && (s === '*' || s === l.side)); if (!l2.length) return '';
    const n = L.lives.filter((q) => q.side === l.side && q.life < l.life).length; return l2[n % l2.length][2]; // (two lives on the same side remember different things)
  }
  know() { const L = this.G.loop; return Object.entries(L.D.know).map(([id, k]) => [k.line, L.again && FACTS[id]?.use ? FACTS[id].use : '']); }
}
