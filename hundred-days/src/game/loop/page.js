/**
 * The page of lives: each one a thread from the first day to its last, leaving an earlier thread at the first thing that
 * went differently. Knots are turning points; a ring is somebody lost; a loose end with nothing on it is a way it hasn't
 * gone yet. Up and down go through the lives; the words below are the chosen one's.
 */
import { TURNS, SIDES, FACTS } from './facts.js';
import { CAST } from '../cast.js';

const esc = (s) => String(s).replace(/</g, '&lt;');
const CSS = `.lives{display:block}.lives svg{width:100%;height:auto;display:block;margin:.2rem 0 .5rem}.lives svg text{font-family:var(--serif);fill:#4a3a2a}.lives .row{cursor:pointer}.lives .cols{display:grid;grid-template-columns:1.15fr 1fr;gap:0 1.6rem}.lives .turns{list-style:none;padding:0;margin:.2rem 0}.lives .turns li{margin:.12rem 0}.lives .turns small{display:inline-block;min-width:3.6rem;opacity:.75}.lives .turns i{opacity:.72}.lives .know{padding-left:1rem;margin:.2rem 0}.lives .know li{margin:.22rem 0}@media(max-width:700px){.lives .cols{grid-template-columns:1fr}}`;
let styled = false;

export class LivesPage {
  constructor(G) { this.G = G; this.at = null; }
  get list() {
    const L = this.G.loop, S = this.G.campaign.S, now = { life: L.life, side: S.side || null, ending: null, title: `Day ${this.G.day}`, day: this.G.day, turns: L.turnsNow(), lost: this.G.events.stopped.map((e) => ({ k: Object.keys(CAST).find((k) => CAST[k].id === e.id), day: e.day, still: e.still })), now: true };
    return [...L.lives, now];
  }
  html() {
    if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
    const all = this.list; if (this.at === null || this.at >= all.length) this.at = all.length - 1;
    return `<div class="lives"><h4>The lives so far<small> · ${all.length === 1 ? 'this is the first' : `this is number ${all.length}`}</small></h4>${this.draw(all)}<div class="cols">${this.words(all[this.at])}</div></div>`;
  }
  step(d) { const n = this.list.length; const a = Math.max(0, Math.min(n - 1, (this.at ?? n - 1) + d)); if (a === this.at) return false; this.at = a; return true; }

  /** The last few lives as threads. */
  draw(all0) {
    const all = all0.slice(-6), off = all0.length - all.length, W = 900, X0 = 34, X1 = 760, rowH = 50, H = 44 + rowH * all.length, x = (d) => X0 + (X1 - X0) * (Math.min(100, d) - 1) / 99, y = (i) => 26 + rowH * i + 12, out = [];
    for (const d of [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]) out.push(`<path d="M${x(d)} 14V${H - 10}" stroke="#8a7350" stroke-opacity=".16"/><text x="${x(d)}" y="11" font-size="11" text-anchor="middle" fill-opacity=".7">${d}</text>`);
    const way = [], val = (l) => new Map(l.turns.filter((t) => t.v).map((t) => [t.id, t]));
    all.forEach((l, i) => {
      // which earlier thread it runs along longest, and where it leaves it
      const mine = val(l); let from = -1, leave = 1; for (let j = 0; j < i; j++) { const o = val(all[j]); let d = Math.min(l.day, all[j].day); for (const [id, t] of mine) if (o.has(id) && o.get(id).v !== t.v) d = Math.min(d, t.day, o.get(id).day); for (const [id, t] of o) if (!mine.has(id) && t.day < l.day) d = Math.min(d, t.day); for (const [id, t] of mine) if (!o.has(id) && t.day < all[j].day) d = Math.min(d, t.day); if (d >= leave) { leave = d; from = j; } }
      while (from >= 0 && way[from].from >= 0 && way[from].leave >= leave) from = way[from].from; way.push({ from, leave }); // (that one was still running along another)
      const col = SIDES[l.side || 'none'][1], sel = i + off === this.at, w = sel ? 3.4 : 2.2, yy = y(i), end = x(l.day); let p;
      if (from < 0) p = `M${x(1)} ${yy}H${end}`; else { const a = Math.max(x(1), x(leave) - 26), y0 = y(from); p = `M${a} ${y0}C${a + 20} ${y0} ${a + 8} ${yy} ${a + 34} ${yy}H${Math.max(end, a + 36)}`; }
      const g = [`<path d="${p}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${l.now ? 'stroke-dasharray="1 0"' : ''}/>`];
      const pos = l.turns.filter((t) => from < 0 || t.day >= leave || !t.v); let lastX = -99, up = false;
      for (const t of pos) {
        const px = Math.min(x(t.day), end); up = px - lastX < 9 ? !up : false; lastX = px;
        const n = t.v && TURNS[t.id] && sel ? this.G.loop.unseen(t.id) : 0; for (let q = 0; q < Math.min(2, n); q++) { const s = q ? 1 : -1; g.push(`<path d="M${px} ${yy}c7 0 7 ${s * 13} 17 ${s * 14}" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="3 3" stroke-opacity=".75"/>`); }
        g.push(`<circle cx="${px}" cy="${yy}" r="${sel ? 4.4 : 3.2}" fill="#f3e8cf" stroke="${col}" stroke-width="2"/>`);
      }
      for (const q of l.lost.slice(0, 9)) { const px = Math.min(x(q.day), end); g.push(`<circle cx="${px}" cy="${yy - 11}" r="3.6" fill="${q.still ? '#a8a9ae' : 'none'}" stroke="#6d5a49" stroke-width="1.4"/>`); }
      const tail = l.now ? `<circle cx="${end}" cy="${yy}" r="5.4" fill="${col}"/><text x="${end + 11}" y="${yy + 5}" font-size="15" font-style="italic">now</text>` : `<path d="M${end} ${yy - 7}V${yy + 7}" stroke="${col}" stroke-width="3"/><text x="${end + 11}" y="${yy + 5}" font-size="15"${sel ? ' font-weight="700"' : ''}>${esc(l.title)}</text>`;
      out.push(`<g class="row" data-life="${i + off}"><rect x="0" y="${yy - 23}" width="${W}" height="${rowH - 4}" fill="#8a6a3a" fill-opacity="${sel ? 0.1 : 0}" rx="6"/><text x="8" y="${yy + 5}" font-size="15" font-weight="${sel ? 700 : 500}">${l.life}</text>${g.join('')}${tail}</g>`);
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Lives so far">${out.join('')}</svg>`;
  }
  words(l) {
    const L = this.G.loop, name = (k) => CAST[k]?.name || 'Somebody', side = SIDES[l.side || 'none'][0];
    const turns = l.turns.map((t) => { const n = t.v ? L.unseen(t.id) : 0; return `<li><small>Day ${t.day}</small> ${esc(t.what ? `${t.what}: ${t.text}` : /^[a-z]/.test(t.text) ? `You ${t.text}` : t.text)}.${n ? ` <i>${n === 1 ? 'It could have gone another way.' : 'It could have gone other ways.'}</i>` : ''}</li>`; });
    const know = Object.entries(L.D.know).map(([id, k]) => `<li>${k.line}${L.again && FACTS[id]?.use ? ` <i>${FACTS[id].use}</i>` : ''}</li>`);
    const lost = l.lost.length ? `<p><b>Lost:</b> ${l.lost.map((q) => `${name(q.k)}${q.still ? ', to the Stillness' : ''} (day ${q.day})`).join(', ')}.</p>` : l.now ? '' : '<p>Nobody was lost.</p>';
    return `<div><h4>Life ${l.life}<small> · ${side}${l.now ? '' : ` · ${l.day < 100 ? `ended on day ${l.day}` : 'a hundred days'}`}</small></h4>${l.now ? '' : `<p><i>${esc(l.title)}.</i></p>`}${lost}${turns.length ? `<ul class="turns">${turns.join('')}</ul>` : '<p class="hint">Nothing has gone one way or the other yet.</p>'}</div><div><h4>What you know now</h4>${know.length ? `<ul class="know">${know.join('')}</ul>` : '<p class="hint">Nothing you couldn’t have been told.</p>'}</div>`;
  }
}
