// Bonds between residents: how each pair of residents actually gets on, and how that changes. Every pair starts from
// the relations written into their character (friends, sisters, rivals…) and then moves with what happens: chatting in
// the street, being at the same party, an apology carried across town, a gift sent through you. Feuds can end;
// strangers can become friends. Residents who get on seek each other out for a natter; rivals keep their distance
// (and occasionally have words). Big changes go in the chronicle, the Gazette and residents' gossip.
import { NPC_BY_ID } from '../data/npcs.js';
import { firstName } from '../core/names.js';

const START = { rival: -45, 'old rival': -30, friend: 40, 'best friend': 60, 'old friend': 45, sister: 55, brother: 55, cousin: 35, mentor: 30, colleague: 20, neighbour: 15, landlord: 10 };
const first = firstName;
export const BOND_NAMES = [[-1000, 'not speaking'], [-60, 'rivals'], [-25, 'frosty'], [-5, 'acquaintances'], [25, 'friendly'], [45, 'friends'], [70, 'close friends']];

export class Bonds {
  constructor(game) { this.game = game; game.bus.on('newDay', () => this.overnight()); }
  /** Life goes on when you're not looking: housemates and workmates warm to each other, a few pairs natter in the
   *  street somewhere, and now and then two acquaintances have a falling-out over something silly. */
  overnight() {
    const g = this.game, ids = Object.keys(NPC_BY_ID).filter((id) => g.npcs && g.npcs.byId[id]);
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const A = NPC_BY_ID[ids[i]], B = NPC_BY_ID[ids[j]];
      if (A.home === B.home || A.work === B.work) this.nudge(ids[i], ids[j], 0.6);
    }
    for (let k = 0; k < 3; k++) { const a = ids[Math.floor(Math.random() * ids.length)], b = ids[Math.floor(Math.random() * ids.length)]; if (a !== b && !this.rivals(a, b)) this.nudge(a, b, 1.5); }
    if (Math.random() < 0.06) { const a = ids[Math.floor(Math.random() * ids.length)], b = ids[Math.floor(Math.random() * ids.length)], v = this.get(a, b);
      if (a !== b && v > -5 && v < 30) this.nudge(a, b, -(30 + v), ['a parking space', 'the last pastry', 'whose turn it was', 'a borrowed ladder', 'the fishing spot', 'a noisy cockerel'][Math.floor(Math.random() * 6)]); }
  }
  get data() { const st = this.game.state; return st.bonds || (st.bonds = {}); }
  key(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  base(a, b) {
    const A = NPC_BY_ID[a], B = NPC_BY_ID[b], ra = A && A.relations && A.relations[b], rb = B && B.relations && B.relations[a];
    const r = ra || rb; if (!r) return 5;
    for (const [k, v] of Object.entries(START)) if (r === k) return v;
    return /rival/.test(r) ? -40 : /friend|sister|brother/.test(r) ? 40 : 15;
  }
  get(a, b) { if (a === b) return 100; const D = this.data, k = this.key(a, b); return D[k] !== undefined ? D[k] : this.base(a, b); }
  name(v) { let n = BOND_NAMES[0][1]; for (const [t, s] of BOND_NAMES) if (v >= t) n = s; return n; }
  label(a, b) { return this.name(this.get(a, b)); }
  rivals(a, b) { return this.get(a, b) < -25; }
  /** Move how a and b get on. Crossing a line (rivals → frosty, acquaintances → friends…) is news. */
  nudge(a, b, n, why) {
    if (!NPC_BY_ID[a] || !NPC_BY_ID[b] || a === b) return;
    const g = this.game, before = this.get(a, b), after = Math.max(-100, Math.min(100, Math.round((before + n) * 10) / 10));
    this.data[this.key(a, b)] = after;
    const was = this.name(before), now = this.name(after); if (was === now) return;
    const A = first(a), B = first(b), up = after > before;
    let line = null;
    if (up && before < -25 && after >= -25) line = `${A} and ${B} have made up${why ? ` (${why})` : ''}. Nobody saw that coming.`;
    else if (up && now === 'friends') line = `${A} and ${B} have become proper friends.`;
    else if (up && now === 'close friends') line = `${A} and ${B} are thick as thieves these days.`;
    else if (!up && now === 'rivals') line = `${A} and ${B} have fallen out${why ? ` over ${why}` : ''}.`;
    if (!line) return;
    if (g.chronicle) g.chronicle.note(up ? '🤝' : '😤', line);
    if (up && g.audio && g.started) g.audio.sfx('makeup');
    if (g.npcs) { g.npcs.remember(a, up ? `${B} and I are getting on, these days` : `${B} and I had words`, { own: true, w: 2 }); g.npcs.remember(b, up ? `${A} and I are getting on, these days` : `${A} and I had words`, { own: true, w: 2 });
      g.npcs.rememberAll(line.replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase()), (x) => x.id !== a && x.id !== b && Math.random() < 0.4); }
  }
  /** Who a resident gets on with best (for chat partners, party seating, meet-up talk). */
  best(id, n = 1) { return Object.keys(NPC_BY_ID).filter((o) => o !== id).sort((x, y) => this.get(id, y) - this.get(id, x)).slice(0, n); }
  worst(id) { const o = Object.keys(NPC_BY_ID).filter((x) => x !== id).sort((x, y) => this.get(id, x) - this.get(id, y))[0]; return o && this.get(id, o) < -5 ? o : null; }
  /** Rows for a resident's friend card. */
  summary(id) {
    const ids = Object.keys(NPC_BY_ID).filter((o) => o !== id), close = ids.filter((o) => this.get(id, o) >= 50), cold = ids.filter((o) => this.get(id, o) < -25);
    return [close.length ? `Close to ${close.slice(0, 3).map(first).join(', ')}` : '', cold.length ? `Not speaking to ${cold.slice(0, 2).map(first).join(', ')}` : ''].filter(Boolean).join(' · ');
  }
}
