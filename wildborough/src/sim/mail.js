// Mail: the Brightwater mailbox (by the gate on the road into town). Every morning residents who like you may write –
// a few warm lines that remember what you've done together, often with a small gift tucked inside. The post office
// also sends the odd notice. The red flag goes up when there's unread mail; read and claim gifts at the box.
import * as THREE from 'three';
import { NPCS, NPC_BY_ID } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { FURNITURE } from './homedecor.js';
import { M } from '../render/materials.js';
import { part, group, cyl, roundedBox } from '../gen/geo.js';
import { fmtMoney } from '../core/util.js';
import { firstName } from '../core/names.js';

const BOX = { x: 118, z: 36 };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// what each resident might tuck into a letter: [item, count] or ['money', n]
const GIFTS = {
  hollis: [['money', 40], ['tea', 1], ['wildflower', 2]], oona: [['brass', 2], ['brass', 2]], ilse: [['tea', 2], ['glowstone', 1]],
  teddy: [['pastry', 2], ['tea', 1]], fennel: [['decor_shell', 1], ['money', 30]], pim: [['berries', 3], ['money', 25]],
  sable: [['bandage', 2], ['berries', 3]], bettina: [['pastry', 3], ['honey', 1]], marlo: [['tea', 2], ['lanternbloom', 1]],
  kit: [['brass', 1], ['glowstone', 1]], rosalind: [['bait', 4], ['fish', 2]], dash: [['money', 50], ['brass', 2]],
  agnes: [['tea', 1], ['feather', 1]], juno: [['glowmoss', 2], ['berries', 3], ['wildflower', 3]],
};
const LINES = {
  hollis: ['The town council (me, mostly) wants you to know Brightwater is a credit to the valley.', 'I have been practising a speech about you two. It is very long.'],
  oona: ['Your engine sounded rough on the hill road yesterday. Bring it in. Don\'t argue.', 'Found these in a drawer. They\'re yours now. Don\'t make it weird.'],
  ilse: ['I have been re-reading Marguerite\'s notebooks. She would have liked you both.', 'The archive is quieter without your questions. Come and ask some.'],
  teddy: ['You missed the best gossip of the week at the café. I saved you a seat and a story.', 'The kettle is always on. That is not a figure of speech, it has a broken switch.'],
  fennel: ['A small token from the shop. Consider it an investment in a good customer.', 'Prices are fair this week. Fair-ish. Come and see.'],
  pim: ['Delivered this one to myself for you. Is that allowed? It is now.', 'Fastest letter in the valley. I timed it.'],
  sable: ['The Mossbacks by the meadow pond have been calmer since you started visiting.', 'If you see an injured creature, these will help. Thank you for caring.'],
  bettina: ['Too many buns again. Do me a favour and eat these.', 'Mint and honey – try it in tea. Trust me.'],
  marlo: ['I wrote a short poem about the lighthouse and nobody to show it to. Will you read it some evening?', 'The inn\'s lanterns burned late last night. I thought of the stories you bring back.'],
  kit: ['I built a thing! It doesn\'t work yet. Come and see it not work!', 'Have you ever wondered what Glowstone sounds like? I have. Constantly.'],
  rosalind: ['Tide\'s good this week. Bring your rod.', 'The Tidewalkers were out at dawn. Thought you\'d want to know.'],
  dash: ['Race me sometime. I\'ll even give you a head start. A small one.', 'Prize money from the last race. You inspired me. Barely.'],
  agnes: ['I walked the north ridge in my head last night. Old surveyors never stop.', 'A feather from my map case. They mark the windiest ridges, you know.'],
  juno: ['The park beds are blooming! Come and smell them.', 'Here – cuttings from the park. Everything grows better when someone is watching.'],
};

export class Mail {
  constructor(game) {
    this.game = game;
    game.bus.on('newDay', () => this.morning());
    const H = game.world.height(BOX.x, BOX.z);
    this.flag = group(game.scene, { p: [BOX.x + 0.24, H + 1.0, BOX.z - 0.08] });
    part(this.flag, cyl(0.015, 0.015, 0.36, 6), M('darkMetal'), { p: [0, 0.18, 0] });
    part(this.flag, roundedBox(0.025, 0.17, 0.26, 0.03), M('enamel', 'coral'), { p: [0, 0.3, -0.12] });
    this.flagUp = 0;
    game.interactions.add({ id: 'mailbox_home', pos: { x: BOX.x, y: H, z: BOX.z }, r: 2.2, prio: 0.3,
      label: () => { const n = this.unread(); return n ? `Check the mail (${n} new)` : 'Mailbox'; }, act: (p) => this.open(p) });
  }
  get st() { const s = this.game.state; return s.mail || (s.mail = { box: [], next: 1, welcomed: false }); }
  unread() { return this.st.box.filter((m) => !m.read).length; }
  send(m) { const st = this.st; m.id = st.next++; m.day = this.game.state.day; m.read = false; st.box.unshift(m); st.box.length = Math.min(st.box.length, 24); return m; }
  morning() {
    const g = this.game, st = this.st, sent = [];
    if (!st.welcomed) { st.welcomed = true; sent.push(this.send({ from: 'Wildborough Post', subject: 'Welcome to the valley', text: 'Your mailbox is open for business! Residents who get to know you may write now and then – often with a little something inside. Check back each morning.', gift: ['pastry', 2] })); }
    const friends = NPCS.map((d) => ({ d, f: Math.max(...g.npcs.rec(d.id).friendship.map((x) => x || 0)) })).filter((o) => o.f >= 1.5);
    friends.sort(() => Math.random() - 0.5);
    for (const { d, f } of friends) {
      if (sent.length >= 2) break;
      const rec = g.npcs.rec(d.id);
      if (rec.lastLetter !== undefined && g.state.day - rec.lastLetter < 3) continue;
      if (Math.random() > 0.25 + Math.min(0.35, f * 0.05)) continue;
      rec.lastLetter = g.state.day;
      sent.push(this.send(this.compose(d, rec, f)));
    }
    if (sent.length) g.toast(null, `📬 ${sent.length === 1 ? 'A letter' : `${sent.length} letters`} waiting in the Brightwater mailbox.`, 'big');
  }
  compose(d, rec, f) {
    const g = this.game, first = firstName(d);
    const mem = rec.memories && rec.memories.find((m) => m.day >= g.state.day - 6);
    const who = g.players.filter(Boolean).map((p) => p.name).join(' & ') || 'neighbours';
    const lines = [pick(LINES[d.id] || ['Just wanted to say hello.'])];
    if (mem) lines.push(`I keep thinking about it – ${mem.text.charAt(0).toLowerCase() + mem.text.slice(1)}.`);
    if (f >= 4) lines.push('You\'ve become real friends to me. I hope you know that.');
    const gift = Math.random() < 0.75 ? pick(GIFTS[d.id] || [['money', 20]]) : null;
    if (gift) lines.push(gift[0] === 'money' ? 'A little something for the house fund.' : 'I\'ve tucked something in for you.');
    return { from: d.name, npc: d.id, subject: `Dear ${who}`, text: lines.join(' ') + ` — ${first}`, gift };
  }
  giftLabel(gf) { if (gf[0] === 'furn') { return `${FURNITURE[gf[1]] ? FURNITURE[gf[1]].name : 'a keepsake'} (to storage)`; } return gf[0] === 'money' ? fmtMoney(gf[1]) : `${gf[1]}× ${ITEMS[gf[0]] ? ITEMS[gf[0]].name : gf[0]}`; }
  open(p, sel = 0) {
    const g = this.game, st = this.st;
    if (!st.box.length) { g.toast(p, g.state.flags.readLetter ? 'The mailbox is empty. Residents who like you write now and then.' : '📭 Nothing in the box, but something\'s glowing on the desk indoors. Go on in.'); return; }
    const o = st.box.slice(0, 10).map((m) => ({ label: `${m.read ? '✉️' : '📩'} ${m.from}${m.gift && !m.claimed ? ' · 🎁' : ''} <s>day ${m.day}</s>`, fn: () => this.read(p, m) }));
    o.push({ label: 'Close', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Brightwater mailbox', sub: `${this.unread()} unread`, text: 'Letters from around the valley.', sel, options: o };
  }
  read(p, m) {
    const g = this.game; m.read = true;
    const o = [];
    if (m.gift && !m.claimed) o.push({ label: `🎁 Take the gift: ${this.giftLabel(m.gift)}`, fn: () => this.claim(p, m) });
    if (m.npc) o.push({ label: `Keep it (+ a little friendship with ${m.from.split(' ')[0]})`, fn: () => { if (!m.kept) { m.kept = true; g.npcs.befriend(m.npc, p.slot, 0.5); } this.open(p); }, disabled: m.kept ? 'Already treasured' : null });
    o.push({ label: 'Back to the mailbox', fn: () => this.open(p) });
    p.dialog = { kind: 'shop', title: m.subject, sub: `from ${m.from}`, text: m.text, sel: 0, options: o };
    g.audio.sfx('tick');
  }
  claim(p, m) {
    const g = this.game; if (m.claimed) return; m.claimed = true;
    if (m.gift[0] === 'money') g.addFunds(m.gift[1], `Gift from ${m.from.split(' ')[0]}`);
    else if (m.gift[0] === 'furn') { const st = g.homeDecor.data.stored; st[m.gift[1]] = (st[m.gift[1]] || 0) + 1; g.toast(p, `🎁 ${this.giftLabel(m.gift)} – hang on to it, or place it from the decorate menu.`); }
    else { p.give(m.gift[0], m.gift[1]); g.toast(p, `+${this.giftLabel(m.gift)}`); }
    g.audio.sfx('coin', p.pos); this.read(p, m);
  }
  update(dt) {
    const want = this.unread() ? 1 : 0; this.flagUp += (want - this.flagUp) * Math.min(1, dt * 4);
    this.flag.rotation.x = -(1 - this.flagUp) * Math.PI / 2;
  }
}
