// Making friends. Residents and returning travellers each have a friendship level that grows when you chat, give
// gifts they like, ask them out, and host them at parties:
//   Stranger › Acquaintance › Neighbour › Friend › Good friend › Close friend › Best friend
//  • Hang out (Neighbour+): invite someone on an outing (walk, café, picnic, animal park, courts, stargazing, the pier).
//    They follow you there; when you arrive you talk. Topics they care about land best.
//  • Gifts: anything in your pack. Favourites delight them; every reaction teaches you a little about their tastes.
//  • Travellers: eight travellers keep coming back to the valley. Greet them, chat and befriend them and they can
//    come to your parties.
//  • Perks: Close friends will do you a favour once a day; Best friends write you a letter and bring a cake to parties.
//  • The Friends tab in your device lists everyone, what you know about them, and where friends are right now.
import { NPCS, NPC_BY_ID } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { travellerLook } from './travellers.js';
import { MONTHS, BIRTHDAYS } from './calendar.js';
import { COMMONS } from '../world/layout.js';
import { icon } from '../ui/icons.js';
import { clamp, rng, pick, fmtTime } from '../core/util.js';
import { firstName } from '../core/names.js';

export const LEVELS = [[0, 'Stranger', '👋'], [1, 'Acquaintance', '🙂'], [2, 'Neighbour', '🏘️'], [4, 'Friend', '🤝'], [6, 'Good friend', '💛'], [8, 'Close friend', '💞'], [10, 'Best friend', '💖']];
export const levelIdx = (f) => { let l = 0; LEVELS.forEach(([n], i) => { if (f >= n) l = i; }); return l; };
export const levelName = (f) => LEVELS[levelIdx(f)][1];
const clean = (s) => s.replace(/"[^"]*" /g, '').replace(/^(Mayor|Professor) /, '');
const first = firstName;
const hearts = (f) => '♥'.repeat(Math.floor(f / 2)) + '♡'.repeat(5 - Math.floor(f / 2));

const INTERESTS = ['town', 'business', 'vehicles', 'machines', 'history', 'research', 'food', 'gossip', 'festival', 'trade', 'delivery', 'wildlife', 'baking', 'stories', 'stars', 'sea', 'racing', 'maps', 'mountains', 'plants'];
const VISITOR_SEEDS = [7011, 7023, 7035, 7047, 7059, 7061, 7073, 7085];
const GIFT_FOODS = Object.keys(ITEMS).filter((k) => ITEMS[k].forage || ITEMS[k].produce || (ITEMS[k].icon && ITEMS[k].icon[0] === 'fish'));

const TOPICS = [
  ['🌦️', 'the weather lately', ['gossip', 'plants', 'sea']], ['🏠', 'how the town has changed', ['town', 'history', 'gossip']], ['🍲', 'their favourite thing to cook', ['food', 'baking', 'festival']],
  ['🛠️', 'something they\'re fixing up', ['machines', 'vehicles', 'trade']], ['🌌', 'what\'s up in the night sky', ['stars', 'stories', 'maps', 'history']], ['🐾', 'the valley\'s creatures', ['wildlife', 'habitat', 'mossbacks', 'plants']],
  ['⛰️', 'where the old roads lead', ['mountains', 'maps', 'history', 'network']], ['🏁', 'who\'s the fastest in the valley', ['racing', 'delivery', 'vehicles']], ['📖', 'a story they love', ['stories', 'history']],
  ['🌊', 'the sea and the tides', ['sea', 'tidewalkers']], ['💼', 'ideas for the town', ['business', 'trade', 'town']], ['🎉', 'the next festival', ['festival', 'food', 'gossip']], ['🔬', 'something they want to discover', ['research', 'machines', 'network']],
];
const PICNIC = [-13, 64];
export const OUTINGS = {
  walk: { icon: '🚶', name: 'Walk and talk round the plaza', hours: [6, 21], int: ['town', 'gossip', 'business', 'festival'], r: 9, where: () => [6, 10], pin: 'the plaza', line: 'Nothing like a stroll.' },
  coffee: { icon: '☕', name: 'Coffee at the Teacup Café', hours: [7, 21], int: ['food', 'baking', 'gossip', 'festival'], r: 7, where: (g) => { const b = g.world.buildings.cafe; return [b.door.x, b.door.z]; }, pin: 'the Teacup Café', line: 'My treat – well, yours.' },
  picnic: { icon: '🧺', name: 'Picnic in the park', hours: [8, 19], int: ['food', 'baking', 'plants', 'stories'], r: 6, where: () => PICNIC, pin: 'the park picnic blanket', line: 'A picnic! I love a picnic.' },
  animals: { icon: '🐑', name: 'Visit the animal park', hours: [8, 20], int: ['wildlife', 'habitat', 'plants', 'mossbacks'], r: 8, where: () => [COMMONS.paddock.x0 + 6, 85], pin: 'the animal park', line: 'Are there goats? Tell me there are goats.' },
  courts: { icon: '🎾', name: 'Watch the courts at the park', hours: [8, 20], int: ['racing', 'delivery', 'vehicles', 'trade'], r: 9, where: () => COMMONS.hub, pin: 'the community park', line: 'Oh, I\'d like to see the courts.' },
  stars: { icon: '🔭', name: 'Stargaze at the Ridge Overlook', hours: [20, 29], int: ['stars', 'stories', 'maps', 'history', 'mountains', 'research'], r: 7, where: () => [-96, -158], pin: 'the Ridge Overlook', line: 'It\'s a long walk, but worth it.' },
  pier: { icon: '🎣', name: 'Sit on the pier', hours: [6, 21], int: ['sea', 'tidewalkers', 'food'], r: 8, where: () => [30, 116], pin: 'the pier', line: 'Salt air. Yes please.' },
};
const FAVOURS = ['rested', 'steady', 'charm', 'sealegs', 'nighteyes', 'lucky'];
const FAV_NAME = { rested: 'well rested', steady: 'steady', charm: 'charming', sealegs: 'sure-footed on boats', nighteyes: 'sharp-eyed after dark', lucky: 'lucky' };

export class Friends {
  constructor(game) {
    this.game = game; this.comps = [];
    this.mkVis = (seed, id) => { const info = travellerLook(seed), r = rng(seed * 3 + 1), it = INTERESTS.slice(), ints = [], likes = []; while (ints.length < 3) ints.push(it.splice(Math.floor(r() * it.length), 1)[0]); const gf = GIFT_FOODS.slice(); while (likes.length < 2 && gf.length) likes.push(gf.splice(Math.floor(r() * gf.length), 1)[0]); return { id, seed, info, name: info.name, ints, likes }; };
    this.vis = VISITOR_SEEDS.map((seed, i) => this.mkVis(seed, 'v' + i));
    this.visBy = Object.fromEntries(this.vis.map((v) => [v.id, v]));
  }
  /** Travellers you've helped join the people who keep coming back (state.helped, keyed by seed). */
  syncVis() {
    const H = this.game.state.helped || {};
    for (const [seed, h] of Object.entries(H)) { const id = 'h' + seed; if (this.visBy[id] || h.settled) continue; const v = this.mkVis(+seed, id); v.name = h.name || v.name; this.vis.push(v); this.visBy[id] = v; }
    this.vis = this.vis.filter((v) => !(v.id[0] === 'h' && H[v.id.slice(1)] && H[v.id.slice(1)].settled)); this.visBy = Object.fromEntries(this.vis.map((v) => [v.id, v]));
  }
  get data() {
    const st = this.game.state, d = st.friends || (st.friends = {});
    d.visitors = d.visitors || {}; d.known = d.known || {}; d.hang = d.hang || {}; d.gifts = d.gifts || {}; d.favour = d.favour || {}; d.stats = d.stats || { hangs: 0, gifts: 0, met: 0 };
    return d;
  }
  // ------------------------------------------------------------ people (residents and travellers behind one shape)
  isVisitor(id) { return typeof id === 'string' && /^[vh]\d+$/.test(id); }
  vrec(id) { const D = this.data.visitors; return D[id] || (D[id] = { f: [0, 0], chat: [-1, -1], met: 0, seen: -1 }); }
  person(id) {
    if (this.isVisitor(id)) { const v = this.visBy[id]; return { id, visitor: true, name: v.name, first: v.name, likes: v.likes, ints: v.ints, look: v.info.look, from: v.info.from, why: v.info.why }; }
    const d = NPC_BY_ID[id]; return { id, name: clean(d.name), first: first(d.name), likes: d.likes, ints: d.interests, look: d.look, def: d, role: d.role };
  }
  f(id, slot) { return this.isVisitor(id) ? this.vrec(id).f[slot] || 0 : this.game.npcs.rec(id).friendship[slot] || 0; }
  gain(id, slot, amt) {
    if (this.isVisitor(id)) { const r = this.vrec(id), pl = this.game.players[slot]; if (amt > 0 && pl && this.game.kitchen && this.game.kitchen.has(pl, 'charm')) amt *= 2; const b = r.f[slot] || 0; r.f[slot] = clamp(b + amt, 0, 10); this.levelUp(id, slot, b, r.f[slot]); }
    else this.game.npcs.befriend(id, slot, amt);
  }
  known(id) { const K = this.data.known; return K[id] || (K[id] = { likes: [], ints: [] }); }
  learnLike(id, item) { const k = this.known(id); if (!k.likes.includes(item)) k.likes.push(item); }
  learnInt(id, int) { const k = this.known(id); if (!k.ints.includes(int)) k.ints.push(int); }
  /** Called whenever friendship rises, from NPCs.befriend or visitors. */
  levelUp(id, slot, before, after) {
    const a = levelIdx(before), b = levelIdx(after); if (b <= a) return;
    const g = this.game, P = this.person(id), p = g.players[slot], L = LEVELS[b];
    if (p) { g.audio.sfx('discover'); g.toast(p, `${L[2]} You and ${P.first} are now ${L[1] === 'Acquaintance' ? 'acquaintances' : L[1].toLowerCase() + 's'}${b === 2 ? ' – you can ask them out now' : b === 5 ? ' – they\'ll do you a favour' : ''}.`, 'big'); }
    if (p && !P.visitor) p.rec.journal.unshift({ day: g.state.day, text: `${P.first} and I became ${L[1].toLowerCase()}s.` });
    if (b === 6 && g.mail && !P.visitor) g.mail.send({ from: P.name, npc: id, subject: `Best friends`, text: `I wanted you to know what these last weeks have meant. Wildborough feels like home because of you. Here's something for the house fund. — ${P.first}`, gift: ['money', 150] });
    g.bus.emit('friendLevel', { id, slot, level: b });
  }
  tasteOf(P, item) {
    const it = ITEMS[item]; if (!it) return 'meh';
    if (P.likes.includes(item) || (P.likes.includes('decor') && item.startsWith('decor_')) || (P.likes.includes('artifact') && /artifact|tablet|relic/.test(item))) return 'loved';
    if (it.meal || it.forage || it.produce || (it.icon && it.icon[0] === 'fish') || item.startsWith('decor_')) return 'nice';
    return 'meh';
  }
  // ------------------------------------------------------------ gifts
  giftCount(id, slot) { const G = this.data.gifts, k = id + ':' + slot, r = G[k]; return r && r.day === this.game.state.day ? r.n : 0; }
  giftMenu(p, id, back) {
    const g = this.game, P = this.person(id), n = this.giftCount(id, p.slot), left = 2 - n;
    const items = Object.keys(p.rec.inv).filter((k) => { const it = ITEMS[k]; return it && p.rec.inv[k] > 0 && !it.key && !it.research && !it.equipment; });
    const rank = { loved: 0, nice: 1, meh: 2 };
    items.sort((a, b) => rank[this.tasteOf(P, a)] - rank[this.tasteOf(P, b)] || ITEMS[a].name.localeCompare(ITEMS[b].name));
    const bd = !P.visitor && g.calendar && g.calendar.isBirthday(id);
    const kn = this.known(id), hint = (k) => (kn.likes.includes(k) ? ' ♥ they love it' : '');
    const opts = items.slice(0, 40).map((k) => ({ label: `${icon(ITEMS[k].icon, 18)} ${ITEMS[k].name} ×${p.rec.inv[k]}${hint(k)}`, disabled: left <= 0, fn: () => this.give(p, id, k, back) }));
    if (!opts.length) opts.push({ label: 'Your pack is empty', disabled: true, fn: () => {} });
    opts.push({ label: '‹ Back', fn: () => (back ? back() : g.dialogue.close(p)) });
    p.dialog = { kind: 'shop', title: P.name, sub: `Give a gift · ${hearts(this.f(id, p.slot))}${left <= 0 ? ' · they\'ve had enough gifts today' : ''}`, sel: 0, options: opts,
      text: bd ? 'It\'s their birthday – a gift means three times as much.' : 'Anything from your pack. Favourites delight them, and you\'ll learn their tastes from how they react. They\'ll take two gifts a day.', npc: p.dialog && p.dialog.npc, prev: null };
  }
  give(p, id, item, back) {
    const g = this.game, P = this.person(id), t = this.tasteOf(P, item), bd = !P.visitor && g.calendar && g.calendar.isBirthday(id);
    p.give(item, -1); const G = this.data.gifts, k = id + ':' + p.slot, r = G[k];
    G[k] = r && r.day === g.state.day ? { day: r.day, n: r.n + 1 } : { day: g.state.day, n: 1 };
    const amt = ({ loved: 1.6, nice: 0.6, meh: 0.25 })[t] * (bd ? 3 : 1);
    this.gain(id, p.slot, amt); this.data.stats.gifts++;
    if (t === 'loved') this.learnLike(id, item);
    if (!P.visitor) g.bus.emit('giftGiven', { p, id, item, taste: t });
    const name = ITEMS[item].name.toLowerCase();
    const say = { loved: [`${name}! How did you know? This is my favourite.`, `Oh, ${name} – you remembered. You really listen.`, `I\'ll treasure this. Thank you.`], nice: [`What a thoughtful gift. Thank you.`, `Lovely – I can always find a use for ${name}.`], meh: [`Oh… thank you. That\'s… something.`, `Well! I\'ll find a place for it.`] }[t];
    if (!P.visitor) g.npcs.remember(id, `${p.name} gave me ${ITEMS[item].name}${bd ? ' on my birthday' : ''}`);
    const n = !P.visitor ? g.npcs.byId[id] : null; if (n) { n.ch.face.expression = t === 'meh' ? 'neutral' : 'happy'; n.exprT = 2; n.anim.play(t === 'loved' ? 'celebrate' : 'nod', 1.2); }
    g.audio.sfx(t === 'loved' ? 'cheer' : 'pickup', p.pos); if (g.cozy) g.cozy.tick('gift');
    this.giftMenu(p, id, back);
    p.dialog.text = pick(Math.random, say) + (t === 'loved' ? '  ♥' : t === 'meh' ? '  (not quite their taste)' : '');
  }
  // ------------------------------------------------------------ favours (Close friends and up)
  favour(p, n, back) {
    const g = this.game, id = n.id, F = this.data.favour, k = id + ':' + p.slot;
    if (F[k] === g.state.day) { p.dialog.text = 'I\'ve already done what I can today. Ask me tomorrow!'; return; }
    F[k] = g.state.day; const buff = FAVOURS[(id.length + g.state.day) % FAVOURS.length];
    g.kitchen && g.kitchen.buff(p, buff, 4); g.audio.sfx('chime');
    p.dialog.text = `Leave it with me. Here – a little something to see you through the day. (You feel ${FAV_NAME[buff]} for 4 hours.)`;
    n.anim.play('gesture', 1.2); n.ch.face.expression = 'happy'; n.exprT = 2;
  }
  // ------------------------------------------------------------ hanging out
  canInvite(p, n) {
    const g = this.game, f = this.f(n.id, p.slot), h = g.state.hour;
    if (f < 2) return 'We could, once we know each other a little better.';
    if (this.data.hang[n.id + ':' + p.slot] === g.state.day) return 'We\'ve had a lovely day already. Tomorrow?';
    if (!n.visible || n.loc !== 'world') return 'I\'m a bit tied up right now.';
    if (this.comps.some((c) => c.n === n)) return 'We\'re already out!';
    if (this.comps.some((c) => c.p === p)) return 'You\'re already out with someone.';
    if (n.activity === 'work' && f < 6 && h >= 8 && h < 17) return 'I\'m on shift. Find me after five, or when we\'re closer – I\'ll cover for you then.';
    if (h < 6 || h >= 22) return 'It\'s awfully late…';
    return null;
  }
  inviteMenu(p, n, back) {
    const g = this.game, P = this.person(n.id), h = g.state.hour, f = this.f(n.id, p.slot);
    const no = this.canInvite(p, n);
    if (no) { p.dialog.text = no; return; }
    const opts = Object.entries(OUTINGS).map(([k, O]) => {
      const hh = h >= O.hours[0] && h < O.hours[1] || (O.hours[1] > 24 && h < O.hours[1] - 24);
      const likes = O.int.some((i) => P.ints.includes(i)) && f >= 4;
      return { label: `${O.icon} ${O.name}${likes ? ' ♥' : ''}`, disabled: !hh, hint: hh ? (likes ? `${P.first} would love this.` : '') : `Best between ${fmtTime(O.hours[0])} and ${fmtTime(O.hours[1] % 24)}.`, fn: () => this.start(p, n, k) };
    });
    opts.push({ label: '‹ Back', fn: () => (back ? back() : p.dialog && g.dialogue.close(p)) });
    p.dialog = { kind: 'shop', title: P.name, sub: 'Hang out', sel: 0, options: opts, npc: p.dialog && p.dialog.npc, text: 'Where shall we go? They\'ll follow you there. A ♥ means it\'s their sort of thing.' };
  }
  start(p, n, key) {
    const g = this.game, O = OUTINGS[key];
    this.data.hang[n.id + ':' + p.slot] = g.state.day;
    this.comps.push({ n, p, key, t: 0, arrived: false, round: 0, gain: 0, hits: 0 });
    n.companion = true; n.talkingTo = null; n.boost = 1;
    const [x, z] = O.where(g); p.rec.pin = { x, z, name: O.pin[0].toUpperCase() + O.pin.slice(1) };
    g.dialogue.close(p); g.audio.sfx('chime');
    g.toast(p, `${O.icon} ${first(n.def.name)}: “${O.line}” Head for ${O.pin} – ${first(n.def.name)} will follow. (Pinned on your compass.)`, 'big');
    n.anim.play('wave', 1.2); n.ch.face.expression = 'happy'; n.exprT = 2;
    // let your partner know, so they can tag along (it counts for them too if they're there at the end)
    const q = g.partnerOf ? g.partnerOf(p) : null;
    if (q && q.loc === 'world' && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 40) g.toast(q, `${O.icon} ${first(n.def.name)} is off to ${O.pin} with ${p.name}. Come along if you like!`);
  }
  end(c, why) {
    const g = this.game, n = c.n, p = c.p, O = OUTINGS[c.key];
    this.comps = this.comps.filter((x) => x !== c); n.companion = false; n.boost = 1;
    g.npcs.resume(n);
    if (why === 'done') {
      const base = 0.6 + (O.int.some((i) => this.person(n.id).ints.includes(i)) ? 0.4 : 0) + c.gain;
      this.gain(n.id, p.slot, base); this.data.stats.hangs++;
      // your partner came along too: the outing counts for them as well (a little less – it wasn't their invite)
      const q = this.along(c);
      if (q) {
        this.gain(n.id, q.slot, base * 0.6); this.data.hang[n.id + ':' + q.slot] = g.state.day;
        q.rec.journal.unshift({ day: g.state.day, text: `${O.name} with ${first(n.def.name)} and ${p.name}.` });
        g.banner(q, `${O.icon} ${first(n.def.name)}`, `${pick(Math.random, ['Thanks for coming along too!', 'The more the merrier.', 'That was even better with the both of you.'])} ${hearts(this.f(n.id, q.slot))}`);
      }
      if (g.memory) g.memory.add(n.id, 'outing', q ? [p.slot, q.slot] : [p.slot], { what: O.name.toLowerCase() }); g.npcs.remember(n.id, q ? `${p.name}, ${q.name} and I went out: ${O.name.toLowerCase()}` : `${p.name} and I went out: ${O.name.toLowerCase()}`);
      g.banner(p, `${O.icon} ${first(n.def.name)}`, `${pick(Math.random, ['What a lovely time.', 'We should do that again.', 'I needed that. Thank you.'])} ${hearts(this.f(n.id, p.slot))}`);
      p.rec.journal.unshift({ day: g.state.day, text: `${O.name} with ${first(n.def.name)}.` });
      if (g.cozy) g.cozy.tick('hangout');
      const pn = O.pin[0].toUpperCase() + O.pin.slice(1); if (p.rec.pin && p.rec.pin.name === pn) p.rec.pin = null;
    } else g.toast(p, why === 'late' ? `${first(n.def.name)}: “It\'s getting late – I\'d better head home. Thanks for today!”` : `${first(n.def.name)}: “Oh, I lost you! Another time.”`);
  }
  /** The other player, if they've come along on this outing (close by, outdoors, not busy in a menu). */
  along(c) {
    const g = this.game, q = g.partnerOf ? g.partnerOf(c.p) : null, n = c.n;
    return q && q.loc === 'world' && q.mode !== 'ko' && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 9 ? q : null;
  }
  moment(p, n, c) {
    const g = this.game, O = OUTINGS[c.key], P = this.person(n.id), f = this.f(n.id, p.slot);
    c.round++;
    const want = TOPICS.filter((t) => t[2].some((i) => P.ints.includes(i))), other = TOPICS.filter((t) => !want.includes(t));
    const pickT = []; const w = want[Math.floor(Math.random() * want.length)]; if (w) pickT.push(w);
    while (pickT.length < 3) { const t = other.length && Math.random() < 0.85 ? other[Math.floor(Math.random() * other.length)] : TOPICS[Math.floor(Math.random() * TOPICS.length)]; if (!pickT.includes(t)) pickT.push(t); }
    pickT.sort(() => Math.random() - 0.5);
    const opts = pickT.map((t) => ({ label: `${t[0]} Talk about ${t[1]}`, fn: () => {
      const hit = t[2].find((i) => P.ints.includes(i));
      if (hit) { c.gain += 0.45; c.hits++; this.learnInt(n.id, hit); n.anim.play('gesture', 1.5); n.ch.face.expression = 'laugh'; n.exprT = 2.5; g.audio.sfx('cheer', n.pos); }
      else { c.gain += 0.1; n.anim.play('nod', 1); }
      const reply = hit ? pick(Math.random, ['Oh, I could talk about that all day!', 'You\'ve got me started now – ', 'Now that\'s a topic.']) : pick(Math.random, ['Hm, I suppose.', 'Not really my thing, but go on.', 'Mm. Interesting enough.']);
      if (c.round < 2) { g.dialogue.close(p); setTimeout(() => this.moment(p, n, c), 900); g.toast(p, `${first(n.def.name)}: “${reply}”`); }
      else { g.dialogue.close(p); g.toast(p, `${first(n.def.name)}: “${reply}”`); this.end(c, 'done'); }
    } }));
    p.dialog = { kind: 'shop', title: P.name, sub: `${O.icon} ${O.name} · ${hearts(f)}`, sel: 0, options: opts, text: c.round === 1 ? `You\'ve arrived at ${O.pin}. ${P.first} looks at ${this.along(c) ? `you and ${this.along(c).name}` : 'you'} expectantly. What do you talk about?` : 'A comfortable pause… and then?' };
  }
  update(dt) {
    const g = this.game, h = g.state.hour;
    for (const c of this.comps.slice()) {
      const n = c.n, p = c.p, O = OUTINGS[c.key]; c.t += dt;
      if (!g.players.includes(p)) { this.end(c, 'lost'); continue; }
      const ref = p.loc === 'world' ? p.pos : (p.outside || p.pos), dist = Math.hypot(n.pos.x - ref.x, n.pos.z - ref.z);
      if (dist > 60 || c.t > 420) { this.end(c, dist > 60 ? 'lost' : 'late'); continue; }
      if (!(h >= O.hours[0] && h < O.hours[1]) && !(O.hours[1] > 24 && h < O.hours[1] - 24) && c.t > 20) { this.end(c, 'late'); continue; }
      const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
      n.dest = { x: ref.x - sy * 1.7 + cy * 1.1, z: ref.z - cy * 1.7 - sy * 1.1, loc: 'world' }; n.boost = clamp(dist / 5, 1, 2.4);
      if (!c.arrived && p.loc === 'world' && !p.dialog && p.mode === 'foot') {
        const [x, z] = O.where(g);
        if (Math.hypot(p.pos.x - x, p.pos.z - z) < O.r && dist < 6) { c.arrived = true; if (p.rec.pin && p.rec.pin.name && p.rec.pin.x === x) p.rec.pin = null; this.moment(p, n, c); }
      }
    }
  }
  // ------------------------------------------------------------ travellers who keep coming back
  pickVisitor(activeIds) {
    this.syncVis(); if (Math.random() > 0.55) return null;
    const free = this.vis.filter((v) => !activeIds.includes(v.id)); return free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }
  visitorTalk(t, p, back) {
    const g = this.game, id = t.visitor, V = this.visBy[id], r = this.vrec(id), f = r.f[p.slot] || 0, first1 = !r.met;
    if (first1) { r.met = 1; this.data.stats.met++; g.audio.sfx('discover'); g.banner(p, `🧳 ${V.name}`, `From ${V.info.from}. A new acquaintance – they may come back to Wildborough.`); this.gain(id, p.slot, 1); }
    const opts = [
      { label: '💬 Chat', fn: () => { if (r.chat[p.slot] !== g.state.day) { r.chat[p.slot] = g.state.day; this.gain(id, p.slot, 0.7); } p.dialog.text = `“${V.info.why}”`; p.dialog.sub = `${levelName(this.f(id, p.slot))} · ${hearts(this.f(id, p.slot))}`; t.pause = Math.max(t.pause, 5); } },
      { label: '🎁 Give a gift…', fn: () => this.giftMenu(p, id, () => this.visitorTalk(t, p)) },
      { label: 'Goodbye', fn: () => g.dialogue.close(p) },
    ];
    p.dialog = { kind: 'shop', title: V.name, sub: `${levelName(f)} · ${hearts(f)}`, sel: 0, options: opts, text: first1 ? `“Hello! I\'m ${V.name}, from ${V.info.from}.”` : `“${pick(Math.random, ['Back again! I couldn\'t stay away.', 'The valley hasn\'t changed – thank goodness.', 'Good to see a friendly face.'])}”` };
  }
  // ------------------------------------------------------------ device tab
  rows(p) {
    this.syncVis(); const g = this.game, slot = p.slot, rows = [], d = this.data;
    const list = NPCS.map((n) => [n, this.f(n.id, slot)]).sort((a, b) => b[1] - a[1]);
    const nf = list.filter(([, f]) => f >= 4).length;
    rows.push({ head: `Friends · ${nf}/${NPCS.length} residents`, label: '🎉 Host a party', sub: g.parties ? g.parties.summary() : '', fn: () => g.parties && g.parties.fromDevice(p) });
    list.forEach(([n, f]) => {
      const P = this.person(n.id), K = this.known(n.id), lv = levelIdx(f), N = g.npcs.byId[n.id], bd = BIRTHDAYS[n.id];
      const loves = [...new Set([...K.likes.map((k) => ITEMS[k] && ITEMS[k].name), ...(lv >= 3 ? n.likes.filter((k) => ITEMS[k]).map((k) => ITEMS[k].name) : [])])].filter(Boolean);
      const talks = [...new Set([...K.ints, ...(lv >= 4 ? n.interests : [])])];
      const where = lv >= 3 && N ? (N.visible ? (N.loc === 'world' ? `Out and about (${Math.round(Math.hypot(N.pos.x - p.pos.x, N.pos.z - p.pos.z))} m)` : `Indoors: ${N.loc}`) : 'At home') : '';
      rows.push({ label: `${LEVELS[lv][2]} ${first(n.name)} ${hearts(f)}`, right: LEVELS[lv][1],
        sub: [n.role, lv >= 2 && g.bonds ? g.bonds.summary(n.id) : '', g.memory && p ? g.memory.summary(n.id, p.slot) : '', bd ? `Birthday ${MONTHS[bd[0]]} ${bd[1]}` : '', loves.length ? `Loves ${loves.slice(0, 3).join(', ')}` : '', talks.length ? `Talks about ${talks.slice(0, 3).join(', ')}` : (lv < 4 ? 'Spend time together to learn more' : ''), where].filter(Boolean).join(' · '),
        fn: () => { if (lv >= 3 && N && N.visible && N.loc === 'world') { p.rec.pin = { x: N.pos.x, z: N.pos.z, name: first(n.name) }; g.toast(p, `📍 ${first(n.name)} pinned on your compass.`); } else g.toast(p, lv < 3 ? `Become friends with ${first(n.name)} to see where they are.` : `${first(n.name)} is indoors right now.`); } });
    });
    const met = this.vis.filter((v) => (d.visitors[v.id] || {}).met);
    rows.push({ head: `Travellers · ${met.length}/${this.vis.length} met`, label: met.length ? met.map((v) => `${v.name} ${hearts(this.f(v.id, slot))}`).join(' · ') : 'Greet the visitors who wander through town. Some come back.', sub: 'Befriend a traveller (♥♥ or more) and they can come to your parties.' });
    rows.push({ label: `📈 ${d.stats.hangs} outings · ${d.stats.gifts} gifts · ${d.stats.met} travellers met`, sub: 'Ask someone out from their dialogue once you\'re neighbours. Close friends will do you favours.' });
    return rows;
  }
}
