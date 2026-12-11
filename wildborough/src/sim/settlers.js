// Settlers: how Wildborough grows. A traveller you help starts coming back as a visitor; help them again and get to
// know them, and once the town counts you as a Local they'll ask whether there's room for one more. Say yes and they
// take a room at the Driftwood Inn for good – a full resident with a schedule, likes, requests, friendships and
// gossip, built from the same figurine you first met on the road.
import { NPCS, NPC_BY_ID } from '../data/npcs.js';

const SURNAMES = ['Ashdown', 'Bellweather', 'Coombe', 'Dunmore', 'Elwood', 'Fairley', 'Greaves', 'Hartwell', 'Ivers', 'Kettle', 'Larkin', 'Merriweather', 'Northcott', 'Penhallow', 'Rook', 'Sallow', 'Thorne', 'Underhill', 'Wick', 'Yarrow'];
const ROLES = [
  [/Mapping/, 'Cartographer', 'museum'], [/Spires/, 'Stargazer', 'park'], [/seed packets/, 'Seed seller', 'store'], [/coast/, 'Coastal walker', 'beach'],
  [/sketch/, 'Painter', 'pier'], [/aunt/, 'Homecomer', 'bakery'], [/passing through/, 'Inn regular', 'inn'], [/fishing/, 'Angler', 'pier'],
  [/mushrooms/, 'Forager', 'meadow'], [/postcards/, 'Postcard maker', 'store'], [/parcel/, 'Courier', 'depot'], [/views/, 'Café critic', 'cafe'],
];
const QUIRKS = ['think', 'scan', 'nod', 'stretch', 'wipe', 'hips', 'tinker', 'watch', 'shrug'];

export class Settlers {
  constructor(game) { this.game = game; }
  get list() { const st = this.game.state; return st.settlers || (st.settlers = []); }
  /** Rebuild settled residents from the save (and drop any left over from another save). */
  load() {
    const g = this.game, keep = new Set(this.list.map((d) => d.id));
    for (const d of NPCS.filter((x) => x.settler && !keep.has(x.id))) g.npcs.remove(d.id);
    for (const d of this.list) if (!g.npcs.byId[d.id]) g.npcs.add(d);
  }
  makeDef(seed, V, h) {
    const info = V.info, r = (k) => ((seed * 9301 + k * 49297) % 233280) / 233280;
    const [, role, work] = ROLES.find(([re]) => re.test(info.why)) || [null, 'Newcomer', 'park'];
    const q = QUIRKS.slice().sort((a, b) => r(a.length) - r(b.length) || a.localeCompare(b)).slice(0, 3);
    return {
      id: 'settler_' + seed, settler: true, seed, quirks: q, name: `${V.name} ${SURNAMES[Math.floor(r(1) * SURNAMES.length)]}`, role, home: 'inn', work,
      look: { ...info.look }, traits: ['curious', 'warm'], likes: (V.likes || []).slice(0, 3), interests: (V.ints || ['town']).slice(0, 2),
      schedule: [[7, 'inn', 'eat'], [9, 'plaza', 'stroll'], [10, work, 'work'], [13, 'cafe', 'eat'], [14, work, 'work'], [17, 'park', 'sit'], [19, 'inn', 'eat'], [22, 'inn', 'sleep']],
      relations: { marlo: 'landlord' },
      lines: { greet: ['I still can\'t quite believe I live here.', `${info.from.replace(/^./, (c) => c.toUpperCase())} feels a long way away now. In a good way.`, 'Morning! Or is it afternoon? I\'ve gone completely native.', `You were the first person in Wildborough to give me the time of day. I don't forget that.`],
        work: [info.why, `Marlo does a very good breakfast. Don't tell Teddy I said so.`], story: {} },
      from: info.from, arrived: this.game.state.day,
    };
  }
  /** Called when you greet a returning visitor: if they're ready to settle, ask. Returns true if it opened a dialog. */
  offer(t, p) {
    const g = this.game, H = g.state.helped || {}, h = H[t.seed];
    if (!t.visitor || t.visitor[0] !== 'h' || !h || h.settled || h.n < 2 || h.asked === g.state.day) return false;
    if (!g.standing || g.standing.level() < 3 || this.list.length >= 3) return false;
    const V = g.friends.visBy[t.visitor]; if (!V) return false;
    h.asked = g.state.day;
    p.dialog = { kind: 'shop', title: t.info.name, sub: `From ${t.info.from}`, sel: 0,
      text: `“Can I ask you something? I keep coming back here. Every time I leave, I'm already planning the next visit. Marlo says there's a room going at the Driftwood Inn – a proper, long-term one. Do you think… would Wildborough have me?”`,
      options: [{ label: '🏡 We\'d love you to stay', fn: () => { g.dialogue.close(p); this.settle(t, p, V, h); } }, { label: 'Maybe one day', fn: () => { p.dialog.text = '“No, you\'re right. One day. I\'ll ask again.”'; p.dialog.options = [{ label: 'Goodbye', fn: () => g.dialogue.close(p) }]; } }] };
    return true;
  }
  settle(t, p, V, h) {
    const g = this.game, def = this.makeDef(t.seed, V, h), vf = g.friends.vrec(t.visitor).f || [0, 0];
    h.settled = true; this.list.push(def); g.friends.syncVis();
    const at = t.pos.clone(); if (g.travellers) g.travellers.despawn(t);
    const n = g.npcs.add(def); n.pos.copy(at); n.loc = 'world'; n.visible = true;
    const rec = g.npcs.rec(def.id); rec.friendship = [Math.max(2, vf[0] || 0), Math.max(2, vf[1] || 0)]; rec.met = { 0: true, 1: true };
    g.npcs.remember(def.id, `${p.name} said Wildborough would have me – and here I am`, { own: true, w: 2 });
    g.npcs.rememberAll(`${V.name} – the traveller from ${t.info.from} – has moved into the Driftwood Inn for good`, (x) => x.id !== def.id && Math.random() < 0.6);
    if (g.bonds) g.bonds.nudge(def.id, 'marlo', 15);
    g.banner(null, `🏡 ${V.name} is moving in`, `A new resident! ${V.name} from ${t.info.from} has taken a room at the Driftwood Inn.`);
    g.audio.sfx('fanfare'); n.anim.play('celebrate', 1.4);
    if (g.chronicle) g.chronicle.note('🏡', `${V.name}, a traveller from ${t.info.from}, moved to Wildborough for good.`);
    if (g.standing) g.standing.add(5, 'a new neighbour');
    if (g.mail) g.mail.send({ from: 'Mayor Hollis', npc: 'hollis', subject: 'A new neighbour', text: `Dear neighbours,\n\nI'm told it was your doing that ${V.name} has decided to stay. Splendid. Wildborough hasn't had a new name on the register in years, and I had to dust off the stamp.\n\nDo make them welcome – though I suspect you already have.\n\n– Hollis` });
    for (const q of g.players) if (q) q.rec.journal.unshift({ day: g.state.day, text: `${V.name} from ${t.info.from} moved to Wildborough. We asked them to stay.` });
  }
}
