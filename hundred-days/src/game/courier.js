/**
 * The courier's work.
 *
 * Every morning there is post: a sack on her step, and one or two people about the plaza with something in
 * their hand. At the sorting table (trade/table.js) she chooses what goes in the bag and in what order; there
 * is never quite room. Letters go through the slot beside a door whether or not anyone is in; parcels want
 * hands, or a step; some things have a way of travelling of their own (trade/round.js).
 *
 *   trade/words.js   what people write on things and say about them     trade/pieces.js  post that is a decision
 *   trade/round.js   how things travel, and how the round went          trade/dead.js    the dead-letter crate
 *   trade/table.js   the sorting table                                  trade/mend.js    the bench beside it
 *   trade/gains.js   what people do for her in return                   trade/things.js  what all this looks like
 *
 * A job { id, from, to, item, size, state, day, due, … }
 *   state   offered (someone is holding it) | table | carrying | tamsin | delivered | returned | lapsed
 *   by, hot, glass, quiet, sign, turn, stopped, label, anon, piece   what is particular about it
 * Jobs from before there was a table have no size: they are parcels.
 */
import * as THREE from 'three';
import { makeRng } from '../core/rng.js';
import { fresh } from './schedule.js';
import { iconSprite } from './ui/icons.js';
import { CAST, KEYS, KEY_OF } from './cast.js';
import { GLASS, HEARD, HEAVY, HOT, LETTERS, PARCELS, POST, QUIET, STOPPED, TURN_NOTES, TURN_THANKS } from './trade/words.js';
import { PIECES } from './trade/pieces.js';
import { COOL, Round, clock, the } from './trade/round.js';
import { DEAD, Dead } from './trade/dead.js';
import { Gains } from './trade/gains.js';
import { Things } from './trade/things.js';
import { Table } from './trade/table.js';
import * as noise from './trade/noise.js';

const ASK = [
  'Could you take {item} to {to}? {hint}',
  'I’ve been meaning to send {item} to {to} since the needle dropped. Before that, actually. {hint}',
  '{to} is waiting on {item}. Say I’d have come myself. I wouldn’t have, but say it. {hint}',
  'It’s only {item}. It’s for {to}. It’s only that I said I would. {hint}',
  'Would {to} think it was odd, if you turned up with {item}? Good. Take it before I decide they would. {hint}',
  'This is {item}, for {to}. Don’t let them say it’s too much. It’s exactly enough. {hint}',
];
const THANKS = [
  'From {from}? Oh, that’s kind of them. And of you.',
  'At last. Tell {from} I said thank you. Tell them I said it nicely.',
  'You came all this way with that? It’s not even my birthday.',
  'I’d given up on this. I’d got quite good at it, too.',
  '{from}! I was only thinking of {from}. No, I wasn’t. But I will be now.',
  'Oh. I wasn’t expecting anything. That’s the best time for it, isn’t it?',
  'Is there something to sign? I used to like signing.',
  'From {from}. Well, now I’ll have to be civil to them.',
  'You’ve kept it dry. In this bag? Thank you.',
  'I’ll open it later. I like to have something to open later.',
];
const COLD = ['It’s cold. …It’s the thought. I’ll warm it up, and have the thought.', 'I’ll have it cold. I like it cold. I’ve just decided.'];
const CHIP = ['There’s a chip out of it. …That’s how I’ll know which one’s mine.', 'It’s got a nick in it. Haven’t we all.'];
const JOIN = ['There’s a join in it. …That’s a good join. That’s better than it was.', 'Somebody’s mended this. You can see where. I like that you can see where.'];
const GOES = ['It’s going! It was stopped! How did you… you sat down and did that? For me?', 'Listen to it. Listen! I’d got used to it being an ornament.'];
const SIGNED = ['Sign? Where? …I’ve spelt it wrong. No, that’s right. It’s been a while since anybody asked.', 'There. That’s my name. It looks quite well, doesn’t it, written down?'];
/** The first few sacks are packed by hand, so that each new thing arrives by itself. */
const PACKED = {
  2: [['odile', 'perrin', 'L', { item: 'a bill marked PAID' }], ['lunet', 'dmitri', 'L', { item: 'a letter with no comma in it' }], ['quill', 'hollis', 'L', { item: 'a folded drawing' }], ['fen', 'ulric', 'P', { item: 'a bundle of lamp wicks' }]],
  4: [['ione', 'dmitri', 'G', { item: 'a lamp chimney', by: 8.5 }], ['ulric', 'vesna', 'L', { item: 'a letter sealed twice', by: 7.5 }], ['perrin', 'odile', 'L', { item: 'a card that says sorry on the front' }], ['hollis', 'quill', 'L', { item: 'a page torn out of a songbook' }], ['casimir', 'penwick', 'P', { item: 'a borrowed book', due: 4 }]],
  6: [['', '', 'H', { n: 0 }], ['vesna', 'quill', 'S', { n: 0 }], ['rosamund', 'corra', 'L', { item: 'a note folded very small' }], ['bastien', 'hollis', 'L', { item: 'a recipe, much crossed out', by: 8 }], ['lunet', 'ulric', 'P', { item: 'a pair of mended gloves', due: 6 }], ['odile', 'casimir', 'L', { item: 'a bill marked PAID' }]],
  10: [['', 'fen', 'W', { n: 0 }], ['corra', 'rosamund', '?', {}], ['odile', 'penwick', 'L', { item: 'an invitation', by: 8 }], ['tamsin', 'lunet', 'L', { item: 'a letter in green ink' }], ['dmitri', 'kesh', 'G', { item: 'a jar of plums', due: 10, by: 9 }], ['quill', 'bastien', 'L', { item: 'a folded drawing' }]],
  14: [['', '', 'Q', { n: 0 }], ['!', 'notice'], ['', '', 'H', { n: 2 }], ['ione', 'ulric', 'L', { item: 'a folded drawing', by: 8 }], ['perrin', 'casimir', 'P', { item: 'a box that rattles', due: 14 }], ['lunet', 'vesna', 'L', { item: 'a thin letter' }]],
  18: [['casimir', 'ione', 'L', { item: 'a letter with a crest on it', sign: true, by: 9 }], ['dmitri', 'tamsin', 'S', { n: 2 }], ['', '', '?', {}], ['hollis', 'casimir', 'L', { item: 'a thick letter', by: 7.5 }], ['fen', 'odile', 'G', { item: 'a flask of hinge tonic', due: 18 }], ['kesh', 'penwick', 'L', { item: 'an invitation' }], ['brann', 'perrin', 'P', { item: 'a bag of odd screws', due: 18 }]],
};

if (typeof window !== 'undefined') window.__trade = { DEAD, PIECES, noise }; // for the test drivers in tools/

export class Courier {
  constructor(game) {
    this.game = game;
    this.jobs = []; this.delivered = 0; this.out = null; this.pieces = {}; this.told = {};
    this.markers = new Map(); this.eyes = new Map();
    this.group = new THREE.Group(); game.scene.add(this.group);
    this.gains = new Gains(game, this); this.round = new Round(game, this); this.dead = new Dead(game);
    this.desk = new Table(game, this); this.things = new Things(game, this);
  }

  /** Where something for a citizen who has stopped is left: their door, or the board for those without one. */
  restingPlace(c) { return c.home ? { pos: c.home.door.stand, mark: c.home.door.outside, where: `at ${c.name.split(' ')[0]}’s door`, sub: `stopped · leave it at ${c.home.name}` } : { pos: this.game.world.noticeBoard.pos, mark: this.game.world.noticeBoard.pos, where: `by the notice board, for ${c.name.split(' ')[0]}`, sub: 'stopped · leave it by the notice board' }; }
  /** Whoever a thing is for or from: also somebody over the canal, once the bridge is up again. */
  byId(id) { const f = (c) => c.dna.id === id; return this.game.citizens.find(f) || this.game.low?.people.find(f); }
  /** Somebody on this side of whatever is shut. */
  who(key) { return this.game.citizens.find((c) => c.dna.id === CAST[key]?.id); }
  words(key) { return POST[key]; }
  first(id) { return this.byId(id)?.name.split(' ')[0] || 'Somebody'; }
  carrying() { return this.jobs.filter((j) => j.state === 'carrying').sort((a, b) => (a.ord ?? 99) - (b.ord ?? 99)); }
  table() { return this.jobs.filter((j) => j.state === 'table'); }
  offerFrom(c) { return this.jobs.find((j) => j.state === 'offered' && j.from === c.dna.id && j.day === this.game.day); }
  parcelsFor(c) { return this.carrying().filter((j) => j.to === c.dna.id && !j.anon); }
  /** Everyone who sent or was sent something that got there on this day. */
  people(day) { return [...new Set(this.jobs.filter((j) => j.done === day).flatMap((j) => [j.from, j.to]))].filter(Boolean); }

  /* ------------------------------------------------------------ the bag */

  size(j) { return j.size || 2; }
  get used() { return this.carrying().reduce((n, j) => n + this.size(j), 0); }
  get cap() { return this.gains.room; }
  /** Room for this as well? One heavy thing always goes, if it goes alone. */
  fits(j) { return this.used + this.size(j) <= this.cap; }
  next() {
    const bag = this.carrying().filter((j) => !j.anon), up = (j) => { const c = this.byId(j.to); return c && !(c.state === 'rundown' && !j.turn); };
    return bag.find((j) => up(j)) || bag[0] || null;
  }
  accept(job) {
    if (!this.fits(job)) return false;
    job.state = 'carrying'; job.ord = Math.max(0, ...this.carrying().map((j) => j.ord || 0)) + 1; if (job.hot) job.hotTo = this.game.hour + COOL; return true;
  }
  /**
   * From the sixth day she does the bag in her sleep: whatever is due, in a hurry or on the way, in a sensible order, as much as goes in.
   * What wants a decision stays on the table: a thing that has stopped (there's the bench for it), and a letter with no name on it.
   */
  _ready(day) {
    const G = this.game, wish = (j) => (j.turn ? 9 : 0) + (j.hot ? 6 : 0) + (j.by ? 5 : 0) + (j.due <= day ? 3 : 0) + (j.piece ? 2 : 0) + (this.through(j) ? 2 : 0) - (this.size(j) >= 4 ? 3 : 0);
    let room = this.cap - this.used; const seq = [], l = this.table().filter((j) => !j.anon && !(j.stopped && !j.mended) && this.byId(j.to)).sort((a, b) => wish(b) - wish(a)).filter((j) => room >= this.size(j) && ((room -= this.size(j)), true));
    let at = G.home.door.outside; const cost = (j) => { const q = this.whereTo(j); return (q ? Math.hypot(q.x - at.x, q.z - at.z) : 99) - (j.turn || j.hot ? 40 : j.by ? 25 : 0); };
    while (l.length) { l.sort((a, b) => cost(a) - cost(b)); const j = l.shift(); seq.push(j); at = this.whereTo(j) || at; }
    for (const j of seq) if (this.accept(j) && j.hot) j.hotTo += 0.5; // (it's as hot as it was when she went out of the door)
    if (seq.length) this.told.packed ||= day;
  }
  /** Out of the bag and back on the table. */
  unpack(job) { job.state = 'table'; delete job.ord; }

  /* ------------------------------------------------------------ what comes in the morning */

  /** New post each morning (the same for the same day). What nobody took yesterday finds its own way, or doesn't. */
  newDay(day) {
    // a loaded game, or a nap: this day's post has already come
    const made = this.genDay === day || this.jobs.some((j) => j.day === day), was = this.genDay || 0;
    if (was > day || this.jobs.some((j) => j.day > day)) this._rewind(day);
    this.genDay = day; this.round.newDay(day); this.eyes.clear();
    if (this.out && this.out.day !== day) this._tamsinBack(true);
    for (const j of this.jobs) {
      if (j.state === 'table' && j.due < day) this._lapse(j);
      if (j.state === 'offered' && (j.day !== day || this.byId(j.from)?.stopped)) j.state = 'gone';
    }
    this.jobs = this.jobs.filter((j) => ['carrying', 'table', 'offered', 'tamsin'].includes(j.state) || (j.done && j.done >= day - 1));
    for (const p of PIECES) if (p.lapse && this.pieces[p.id] && !this.pieces[p.id].end && this.pieces[p.id].day < day && !this.jobs.some((j) => j.piece === p.id && j.state === 'carrying')) { this.pieces[p.id].end = 'lapse'; }
    if (made) return;
    if (this.game.campaign?.S.upto === 1 && day === 1) return this._first();
    const r = makeRng(day * 7919 + 13), cs = this.game.citizens.filter((c) => !c.stopped); if (cs.length < 2) return;
    const used = this._sack(day, r, cs); if (day >= 6) this._ready(day);
    // and somebody in the open with something in their hand; whoever has something the courier needs, and doesn't trust her yet, first
    const wary = this.game.quest?.wary?.() || [], one = wary.length ? wary[day % wary.length] : null, n = day < 4 ? 2 : 1 + (day % 2);
    for (let k = 0, tries = 0; k < n && tries < 40; tries++) {
      const from = !k && one && !used.has(one.dna.id) ? one : r.pick(cs), to = r.pick(cs); if (from === to || (to.low && r.next() < 0.7) || used.has(from.dna.id)) continue;
      used.add(from.dna.id); const big = r.next() < 0.35; this._add({ id: `${day}-${k}`, from: from.dna.id, to: to.dna.id, item: r.pick(big ? PARCELS : LETTERS), size: big ? 2 : 1, state: 'offered', day, ask: r.int(0, ASK.length - 1) }); k++;
    }
  }
  _add(j) { j.due ??= j.day; this.jobs.push(j); return j; }

  /** The first day has two parcels: Quill's, which is short and near, and one that asks for a walk. */
  _first() {
    [['quill', 'dmitri', 'a drawing of three rings, rolled up', 2], ['odile', 'hollis', 'a borrowed book', 2]].forEach(([a, b, item, size], k) => { if (this.who(a) && this.who(b)) this._add({ id: `1-${k}`, from: CAST[a].id, to: CAST[b].id, item, size, state: 'offered', day: 1, ask: k * 2 }); });
  }

  /** Fill the sack on her step. Returns everybody who has put something in it. */
  _sack(day, r, cs) {
    const used = new Set(), G = this.game, S = G.campaign.S, ok = (k) => { const c = this.who(k); return c && !c.stopped; }; let n = 0;
    const put = (from, to, o) => { if (!ok(to) || (from && !ok(from))) return null; const f = from && CAST[from].id; if (f) used.add(f); return this._add({ id: `s${day}-${n++}`, from: f || null, to: CAST[to].id, state: 'table', day, size: 1, ...o }); };
    const kind = (from, to, t, o = {}) => {
      const pickFrom = (l) => { for (let i = 0; i < 8; i++) { const q = l[(i ? r.int(0, l.length - 1) : o.n ?? r.int(0, l.length - 1)) % l.length]; if (ok(q[1]) && ok(q[2])) return q; } return null; };
      if (t === 'L') return put(from, to, { item: r.pick(LETTERS), ...o });
      if (t === 'P') return put(from, to, { item: r.pick(PARCELS), size: 2, due: day + 1, ...o });
      if (t === 'G') return put(from, to, { item: r.pick(GLASS), size: 2, glass: true, ...o });
      if (t === 'W') { const l = HEAVY.filter((x) => ok(x[1]) && x[1] !== to), q = HEAVY[o.n] || r.pick(l.length ? l : HEAVY), who = to || r.pick(KEYS.filter((k) => ok(k) && !this.who(k).low && k !== q[1])); return put(q[1], who, { item: q[0], size: 4, note: q[2], due: day + 2 }); }
      if (t === 'S') { const q = pickFrom(STOPPED); return q && put(q[1], q[2], { item: q[0], size: 2, stopped: true, note: q[3], due: day + 2 }); }
      if (t === 'Q') { const q = QUIET[(o.n ?? r.int(0, QUIET.length - 1)) % QUIET.length]; return ok(q[0]) && ok(q[1]) && ok(q[2]) ? put(q[0], q[1], { item: q[3], size: 1, quiet: CAST[q[2]].id, note: q[4], seenLine: q[5], due: day + 1 }) : null; }
      if (t === 'H') { const q = pickFrom(HOT); return q && put(q[1], q[2], { item: q[0], size: 2, hot: true, note: q[3] }); }
      if (t === '?') { const keys = KEYS.filter((k) => ok(k) && k !== from && POST[k].label), k = to || r.pick(keys), l = POST[k].label; return put(from || r.pick(keys.filter((x) => x !== k)), k, { item: 'a letter with no name on it', label: l[r.int(0, l.length - 1)], anon: true, due: day + 3 }); }
      if (t === 'T') { const e = this._flagging(day); if (!e) return null; const giver = r.pick(keysNot(ok, e.key)); return put(giver, e.key, { item: 'a spare turn, in a tin', turn: true, by: Math.max(8, Math.floor(e.hour)), falls: e.hour, note: r.pick(TURN_NOTES) }); }
      return null;
    };
    const keysNot = (f, k) => KEYS.filter((x) => f(x) && x !== k);
    const piece = (p) => { const S1 = S, from = typeof p.from === 'function' ? p.from(S1) : p.from, to = typeof p.to === 'function' ? p.to(S1) : p.to; const j = this._add({ id: `p-${p.id}`, from: from ? CAST[from].id : null, to: CAST[to].id, item: p.what, size: p.size, state: 'table', day, due: day + 9, note: p.note, piece: p.id, sign: p.sign }); if (from) used.add(j.from); this.pieces[p.id] = { day }; };
    const due = PIECES.filter((p) => !this.pieces[p.id] && day >= p.day && (p.any || day < p.day + 8) && (!p.when || p.when(S, G.campaign)) && (typeof p.to === 'function' || ok(p.to)) && (!p.from || typeof p.from === 'function' || ok(p.from)));
    const plan = PACKED[day], over = KEYS.filter((k) => this.who(k)?.low && ok(k));
    // a life is short, and so is a round: four things in the sack, or five (each says a little more than it did when there were twice as many days to carry them)
    if (plan) { for (const [a, b, t, o] of plan.slice(0, G.loop?.again ? 2 : day >= 14 ? 3 : 4)) if (a === '!') { const p = due.find((q) => q.id === b); if (p) piece(p); } else kind(a || null, b || null, t, { ...o }); return used; }
    if (day < 3 || day >= 100) return used;
    due.slice(0, 1).forEach(piece);
    // one for the other side of the bridge, or from it; it can wait a day or two, and it had better
    if (over.length && day % 2 === 0) { const k = r.pick(over), here = KEYS.filter((x) => ok(x) && !this.who(x).low), out = r.next() < 0.7; kind(out ? r.pick(here) : k, out ? k : r.pick(here), out && r.next() < 0.3 ? 'P' : 'L', { due: day + 3 }); }
    // ordinary days: a few letters (two of them, if it can be managed, for the same door), a parcel, and something with a mind of its own
    const alive = KEYS.filter((k) => ok(k) && !this.who(k).low), any = (not) => { for (let i = 0; i < 20; i++) { const k = r.pick(alive); if (k !== not && !used.has(CAST[k].id)) return k; } return null; };
    const letters = G.loop?.again || day >= 14 ? 1 : 2; // she has done this round before // towards the end people go round themselves, while they can
    let door = null, last = null;
    for (let i = 0; i < letters; i++) { const same = i === 1 && door ? alive.filter((k) => CAST[k].home === door && k !== last) : null, to = same?.length ? r.pick(same) : r.pick(alive), from = any(to); if (!from) break; door ||= CAST[to].home; last = to; kind(from, to, 'L', i === 0 && r.next() < 0.75 ? { by: r.pick([7.5, 8, 8, 8.5, 9]) } : i === 2 && day > 18 && r.next() < 0.4 ? { sign: true } : {}); }
    const pool = [day >= 3 && 'G', day >= 6 && 'H', day >= 6 && 'S', day >= 11 && 'W', day >= 11 && '?', day >= 15 && 'Q', 'P'].filter(Boolean), odd = r.pick(pool), odd2 = r.pick(pool.filter((x) => x !== odd));
    for (const t of day >= 22 ? [] : day >= 9 ? [odd, odd2] : [odd]) { if (['H', 'W', 'S', 'Q', '?'].includes(t)) kind(null, null, t); else { const to = r.pick(alive), from = any(to); if (from) kind(from, to, t, { due: day, ...(r.next() < 0.45 ? { by: r.pick([8.5, 9, 10]) } : {}) }); } }
    if (day >= 22) kind(null, null, 'T');
    return used;
  }
  /** Somebody who is going to run down today, late enough in it to be reached first: { key, hour }. */
  _flagging(day) {
    const G = this.game, r = makeRng(day * 4241 + 7), list = G.events.fallen(day, G.reserveNow(), r), out = [];
    for (const c of list) { const hour = 9 + r.next() * 8; if (hour > 10 && !c.low) out.push({ key: KEY_OF[c.dna.id], hour }); }
    // before the falls begin in earnest: whoever leaks worst is living close to the edge already (see step)
    if (!out.length) { const weak = G.citizens.filter((c) => !c.stopped && !c.low && !G.campaign.needs(c) && !G.strands?.needs(c) && ['elder', 'outcast', 'youth', 'scholar'].includes(c.arch)); if (weak.length) out.push({ key: KEY_OF[r.pick(weak).dna.id], hour: 12.8 + r.next() * 2.5 }); }
    return out.sort((a, b) => a.hour - b.hour)[0] || null;
  }
  /** Days go by in a summary. If they were spent carrying, what was waiting has gone where it was going. */
  pass(stance) { for (const j of this.jobs) if (['table', 'carrying', 'tamsin'].includes(j.state) && !j.anon && !j.piece && (stance === 'carry' || j.state === 'tamsin') && !this.byId(j.to).stopped && !(j.crack >= 1) && !(j.stopped && !j.mended)) { if (j.state !== 'table') this.delivered++; j.state = 'delivered'; j.done = this.game.day; } this.out = null; }
  /** Nobody took it. */
  _lapse(j) {
    j.state = 'lapsed'; if (j.piece) return; const from = this.byId(j.from);
    if (from && !from.stopped && from.trust && !j.anon) this.game.remember(from, { kind: 'lapsed', item: j.item });
  }
  _rewind(day) {
    this.jobs = this.jobs.filter((j) => j.day < day && j.state === 'carrying'); this.genDay = 0; this.out = null;
    for (const k in this.pieces) if (this.pieces[k].day >= day) delete this.pieces[k]; this.round.hist = this.round.hist.filter((h) => h.d < day); this.gains.rewind(day); this.dead.rewind(day); for (const k in this.told) if (this.told[k] >= day) delete this.told[k];
  }

  /* ------------------------------------------------------------ handing over */

  /** Dialogue options this citizen adds to a conversation. */
  options(c, ui) {
    const out = [], G = this.game, S = G.campaign.S, mine = this.parcelsFor(c), plain = mine.filter((j) => !j.piece), k = KEY_OF[c.dna.id];
    if (plain.length > 1) out.push([`Hand over all ${plain.length === 2 ? 'of it: both of them' : `${plain.length}`}`.replace('all of it: ', ''), () => ui.deliver(plain)]);
    else for (const j of plain) out.push([`Hand over ${the(j.item)}`, () => ui.deliver([j])]);
    for (const j of mine) if (j.piece) { const p = PIECES.find((q) => q.id === j.piece); if (S[p.flag] !== 'kept') out.push([p.label, () => G.campaign.play({ id: 'post:' + p.id, scene: p.scene, title: c.name }, c)]); }
    for (const j of this.carrying()) {
      const p = j.piece && PIECES.find((q) => q.id === j.piece);
      if (p?.back && S[p.flag] === 'kept' && j.from === c.dna.id) out.push([p.back[0], () => { j.state = 'returned'; this.pieces[p.id].end = 'back'; G.bond(c, p.back[2] * 2, 'scene'); ui.say(c, p.back[1]); ui.refresh(); }]);
      if (p?.sender && j.from === c.dna.id && !S[p.flag]) out.push([p.sender[0], () => G.campaign.play({ id: `post:${p.id}:from`, scene: p.sender[1], title: c.name }, c)]);
    }
    // no name on it: is it theirs?
    for (const j of this.carrying()) if (j.anon && !(j.asked || []).includes(k)) out.push([`Is this you? “${j.label}”`, () => this._claim(j, c, k, ui)]);
    // the one it was for has stopped: the sender can have it back
    for (const j of this.carrying()) if (j.from === c.dna.id && !j.piece && !j.anon && this.byId(j.to).stopped) out.push([`About ${the(j.item)} for ${this.first(j.to)}`, () => {
      j.state = 'returned'; G.bond(c, 1, 'post');
      ui.say(c, `Stopped? …I kept meaning to go myself. Give it here, courier. I’ll look after ${the(j.item)} for them.`); ui.refresh();
    }]);
    const offer = this.offerFrom(c);
    if (offer) out.push(['Anything to deliver today?', () => ui.offer(offer)]);
    out.push(...this.dead.options(c, ui), ...this.gains.options(c, ui));
    return out;
  }
  _claim(j, c, k, ui) {
    (j.asked ||= []).push(k);
    if (j.to !== c.dna.id) { this.round.S.wrong++; ui.say(c, POST[k]?.not || 'No. It isn’t me.'); ui.refresh(); return; }
    j.anon = false; j.wasAnon = true; ui.deliver([j], `“${j.label}.” …Well. Yes. I suppose that is me.`);
  }

  askLine(job) {
    const to = this.byId(job.to);
    if (job.ret) return `Since you’re going back that way… would you take ${job.item} to ${to.name.split(' ')[0]}? Tell them it’s my answer.`;
    const hint = to.home ? `${to.home.name}, if they’re not about.` : to.low ? 'The red boat, over the canal. Knock on the side.' : 'They keep to the plaza.';
    return ASK[(job.ask + job.day) % ASK.length].replace('{item}', job.item).replace('{to}', to.name).replace('{hint}', hint);
  }
  /** What someone says with it in their hands. */
  thanksLine(job, o = {}) {
    const k = KEY_OF[job.to], p = POST[k], day = this.game.day, seed = job.item.length + job.day, from = job.from && !job.wasAnon ? this.first(job.from) : null;
    if (o.seen && job.seenLine) { const w = this.byId(job.quiet); return `Oh, now you’ve done it. ${w.name.split(' ')[0]}’s seen.`; }
    if (job.turn) return fresh(TURN_THANKS, seed, day) || 'It’s warm. Thank you.';
    if (o.broke && !job.stopped) return p?.broke || 'Oh. …Well, it’s here.';
    if (job.stopped) return job.mended ? fresh(GOES, seed, day) || 'It goes!' : 'It’s stopped. …Was it always stopped? Well. It’s very well made, for something that doesn’t do anything.';
    if (job.mended) return fresh(JOIN, seed, day) || 'That’s a good join.';
    if (o.cold) return fresh(COLD, seed, day) || p.late;
    if (o.late) return p?.late || 'I’d nearly given it up. Thank you.';
    if (o.chip) return fresh(CHIP, seed, day) || 'It’s a bit chipped. So am I.';
    if (job.sign) { const s = fresh(SIGNED, seed, day); if (s) return s; }
    const own = seed % 3 || !from ? fresh(p?.thanks || [], seed, day) : null;
    return own || (from && fresh(THANKS, seed, day)?.replaceAll('{from}', from)) || fresh(p?.thanks || ['Thank you, courier.'], seed + 1, day) || 'Thank you, courier.';
  }

  /** It has got there. how: 'hand', 'box' (the slot by the door), 'step', 'tamsin'. Returns what became of it. */
  complete(job, inPerson, how = inPerson ? 'hand' : 'step') {
    const G = this.game, from = job.from && this.byId(job.from), to = this.byId(job.to), o = how === 'tamsin' ? {} : this.round.judge(job, how), size = this.size(job);
    job.state = 'delivered'; job.done = G.day; this.delivered++; if (how === 'tamsin') { this.round.S.done++; }
    const k = (o.late || o.cold ? 0.6 : 1) * (o.broke ? 0.5 : 1) * (how === 'tamsin' ? 0.6 : 1), known = (c) => c && !c.stopped && (c.trust || inPerson);
    if (known(from)) G.bond(from, k * (job.turn ? 1 : size > 2 ? 1.2 : size > 1 ? 0.8 : 0.55), 'post');
    if (!to.stopped) { if (inPerson) G.bond(to, (job.turn ? 1.6 : job.mended ? 1.3 : 0.8) * (o.broke ? 0.4 : 1), job.turn ? 'turn' : 'got'); else if (to.trust) G.bond(to, 0.15 * k, 'box'); }
    if (from) G.remember(from, { kind: 'sent', who: job.to, item: the(job.item) });
    const bad = o.seen ? 'seen' : o.broke && !job.stopped ? 'broke' : o.late || o.cold ? 'late' : job.mended && job.stopped ? 'mended' : null;
    G.remember(to, bad ? { kind: bad, who: job.from, item: the(job.item) } : { kind: 'got', who: job.wasAnon ? null : job.from, item: the(job.item) });
    if (job.turn) { const e = G.events.plan.find((q) => q.id === job.to && !q.done); if (e) e.done = true; }
    if (o.seen) { const w = this.byId(job.quiet); G.later(900, () => { G.toast(`${w.name.split(' ')[0]}: “${job.seenLine}”`); G.sound.voice(w.dna.seed, 5, 0.06); }); }
    if (how !== 'tamsin') { this.round.bump(job); this.round.settle(); }
    return o;
  }

  /**
   * A delivery in person sometimes prompts a reply: the recipient asks the courier to carry
   * something back the same day (deterministic per job).
   */
  returnJob(job) {
    const h = [...job.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7), day = this.game.day;
    if (h % 3 || job.ret || !job.from || job.wasAnon || this.byId(job.from).stopped || this.offerFrom(this.byId(job.to)) || this.jobs.some((q) => q.ret && q.day === day)) return null;
    const r = makeRng(h);
    return this._add({ id: `${job.id}r`, from: job.to, to: job.from, item: r.pick(LETTERS.filter((i) => i !== job.item)), size: 1, state: 'offered', day, ask: 3, ret: true });
  }

  /* ------------------------------------------------------------ at doors */

  /** Where somebody's letters go: a house's slot, a tin nailed up by the crates, a bucket on a boat. */
  slotOf(c) { return c.home ? c.home.name : c.low ? 'boat' : 'crates'; }
  /** Can it go through a slot? */
  through(j) { return this.size(j) === 1 && !j.sign && !j.turn && !j.quiet && !j.piece && !j.anon; }
  doorDrops() { return this.carrying().map((j) => ({ job: j, c: this.byId(j.to) })).filter(({ job, c }) => !this.through(job) && !job.sign && !job.turn && !job.quiet && !job.piece && !job.anon && c.home && !c.stopped && (c.state === 'inside' || this.game.rule?.mood(c) === 'shut')); } // (or they won't take it from her hand)

  interactables(offer, score) {
    const G = this.game, bag = this.carrying(), P = G.player;
    this.gains.interactables(offer, score); this.dead.interactables(offer, score);
    // the table in her room
    if (G.rooms.of(P.pos)) { if (G.room?.id === 'home') this.desk.interactables(offer, score); }
    else {
      // through the slot, all for this house at once
      const slots = new Map(); for (const j of bag) if (this.through(j)) { const c = this.byId(j.to), b = this.slotOf(c); if (!slots.has(b)) slots.set(b, []); slots.get(b).push(j); }
      for (const [name, js] of slots) {
        const at = this.things.boxes.get(name); if (!at) continue; const house = this.byId(js[0].to).home, stand = house ? house.door.stand : at, tin = name === 'boat' ? 'Dob’s bucket' : 'Corra’s tin', gone = js.every((j) => this.byId(j.to).stopped);
        offer(Math.max(score(stand, 1.7), score(at, 1.7)) + 0.5, { label: gone ? `Post ${the(js[0].item)}, all the same` : js.length > 1 ? `Post ${['', '', 'both', 'all three', 'all four', 'all five'][js.length] || `all ${js.length}`} ${house ? `at ${name}` : `in ${tin}`}` : house ? `Post ${the(js[0].item)} at ${name}` : `Put ${the(js[0].item)} in ${tin}`, act: () => this._post(js, at) });
      }
      for (const { job, c } of this.doorDrops()) {
        const s = c.home.door.stand; if (!job.hot || !job.cold) offer(score(s, 1.6) + 0.42, { label: `Knock for ${this.first(job.to)}`, act: () => this._knock(c, s) });
        offer(score(s, 1.6) + 0.35, { label: `Leave ${the(job.item)} at ${c.name}’s door`, act: () => { G.life?.ilse.knock(); const o = this.complete(job, false); G.sound.click(); G.toast(`Left on the step at ${c.home.name}. ${this.first(job.to)} will find it.${o.broke ? ' There’ll be some of it to find.' : ''}`); } });
      }
      for (const j of bag) if ((j.sign || j.turn || j.quiet || j.piece) && !j.anon) { const c = this.byId(j.to); if (c.home && !c.stopped && c.state === 'inside') offer(score(c.home.door.stand, 1.6) + 0.42, { label: `Knock for ${this.first(j.to)}`, act: () => this._knock(c, c.home.door.stand) }); }
    }
    // somebody has run down with their spare turn still in her bag
    for (const j of bag) if (j.turn) { const c = this.byId(j.to); if (c.state === 'rundown' && !G.action.rescue.holds(c)) offer(score(c.pos, 2.4) + 0.8, { label: `Give ${this.first(j.to)} the turn in the tin`, act: () => this._late(j, c) }); }
    // what is left for people who have stopped
    for (const j of bag) {
      const c = this.byId(j.to); if (!c.stopped || j.anon || this.through(j)) continue; const r = this.restingPlace(c);
      offer(score(r.pos, 1.8) + 0.4, { label: `Leave ${the(j.item)} ${r.where}`, act: () => { this.complete(j, false); G.sound.click(); G.toast(`You leave ${the(j.item)} ${r.where}. Nobody will come for it. It was carried all the way, though.`); } });
    }
  }
  _post(js, at) {
    const G = this.game, P = G.player, gone = js.filter((j) => this.byId(j.to).stopped), out = js.map((j) => this.complete(j, false, 'box'));
    this.things.post(at, js.length); noise.flap(G.sound); G.rumble?.(0.15, 0.3, 90); P.body.overlay('point', 0.1); G.later(480, () => { if (P.body.anim.overlay?.name === 'point') P.body.overlay(null, 0.25); });
    const left = this.carrying().filter((j) => !j.anon).length;
    if (gone.length) G.toast(`It goes through, and you hear it land. ${this.first(gone[0].to)} would have liked to be asked.`);
    else if (out.some((o) => o.late) || !left || !this.told.box) { this.told.box ||= G.day; G.toast(`${js.length > 1 ? `${js.length} through the slot` : 'Through the slot'}.${left ? ` ${left} still in the bag.` : ''}${out.some((o) => o.late) ? ' Later than somebody hoped.' : ''}`); }
  }
  _knock(c, at) { const G = this.game, P = G.player; noise.knock(G.sound); G.rumble?.(0.3, 0.1, 120); P.body.yaw = c.home.door.yaw; P.body.overlay('point', 0.1); G.later(700, () => P.body.anim.overlay?.name === 'point' && P.body.overlay(null, 0.3)); G.later(650, () => { if (!this.round.call(c, 30)) G.toast('Nobody comes. There’s a light on. You give it a minute.'); }); }
  _late(j, c) { const G = this.game; j.state = 'delivered'; j.done = G.day; this.delivered++; this.round.S.done++; this.round.S.late++; G.events.settle(c); G.helpUp(c, 2.5, `It was meant for before. It does for after. ${this.first(j.to)} ticks, and sits up.`); }

  /* ------------------------------------------------------------ the apprentice */

  /** Give one thing to Tamsin to run round with. */
  canSend(j) { return this.gains.has('tamsin') && !this.out && this.size(j) <= 2 && !j.sign && !j.quiet && !j.piece && !j.anon && !j.turn && !j.stopped && this.game.hour < 17 && CAST.tamsin.id !== j.to && !this.byId(j.to).low && !this.byId(j.to).stopped; }
  send(j) { j.state = 'tamsin'; delete j.ord; this.out = { job: j, at: this.game.hour + 1.2 + (j.item.length % 5) * 0.15, day: this.game.day }; }
  _tamsinBack(quiet) {
    const o = this.out; this.out = null; if (!o) return; const j = this.jobs.find((q) => q.id === o.job.id) || o.job; if (j.state !== 'tamsin') return; const late = j.by && o.at > j.by; this.complete(j, false, 'tamsin'); const t = this.who('tamsin'); if (t) this.game.bond(t, 1, 'round', true);
    if (!quiet) this.game.toast(`Tamsin goes by at a trot. “${this.first(j.to)}, ${late ? 'a bit late' : 'done'}! ${['Knocked twice!', 'Mind the third step!', 'They gave me a biscuit!', 'There was a dog!', 'I said it was from the Post!'][(j.day + j.item.length) % 5]}”`);
  }

  /* ------------------------------------------------------------ every frame */

  /** Called with the rest of the day's business (errands.js). */
  step(dt, ctx) {
    const G = this.game, S = G.campaign.S; this.round.update(dt, ctx); this.things.update(dt);
    if (this.out && ctx.hour >= this.out.at) this._tamsinBack();
    if (G.input.pressed.has('whistle')) this.round.whistle();
    if (G.frame % 20) return;
    if (!G.dialog && G.player.state === 'free') this.gains.notice();
    // the tin wasn't there in time
    for (const j of this.jobs) if (j.turn && j.day === G.day && j.falls && ctx.hour >= j.falls && ['table', 'carrying'].includes(j.state)) { const E = G.events; if (!E.plan.some((e) => e.id === j.to) && !E.settled.some((e) => e.id === j.to) && !E.isCarried(this.byId(j.to), ctx.hour)) E.plan.push({ id: j.to, hour: j.falls, done: false }); delete j.falls; }
    for (const j of this.carrying()) if (j.piece) { const p = PIECES.find((q) => q.id === j.piece), f = S[p.flag]; if (f === 'given') { this.pieces[p.id].end = 'given'; this.complete(j, true); } else if (f === 'talked') { this.pieces[p.id].end = 'talked'; j.state = 'returned'; } else if (f === 'held') { this.pieces[p.id].end ||= 'held'; j.state = 'returned'; } }
  }

  /** Where the person this is for can be found now. */
  whereTo(j) { const c = this.byId(j.to); if (c.stopped) return this.restingPlace(c).mark; if (this.through(j)) return c.home ? c.home.door.outside : this.things.boxes.get(this.slotOf(c)) || c.pos; return c.awake || !c.home ? c.pos : c.home.door.outside; }

  /** Markers above people, edge arrows for off-screen recipients, and an eye over anyone who mustn't look. */
  update() {
    const want = new Map(), G = this.game, nx = this.next();
    for (const j of this.jobs) {
      if (j.state === 'carrying' && !j.anon) want.set(j.to, { kind: 'deliver', j: want.get(j.to)?.j === nx ? nx : j });
      else if (j.state === 'offered' && j.day === G.day && !want.has(j.from)) want.set(j.from, { kind: 'offer', j });
    }
    for (const j of this.carrying()) if (j.quiet && !want.has(j.quiet)) want.set(j.quiet, { kind: this.round.sees(this.byId(j.quiet)) ? 'eye' : 'shut', j, eye: true });
    for (const [id, m] of this.markers) if (!want.has(id)) { this.group.remove(m); this.markers.delete(id); }
    const t = performance.now() / 1000;
    for (const [id, { kind, j, eye }] of want) {
      const c = this.byId(id); if (!c) continue;
      let m = this.markers.get(id);
      if (!m || m.userData.icon !== kind) { if (m) this.group.remove(m); m = iconSprite(kind); this.group.add(m); this.markers.set(id, m); }
      const at = kind === 'deliver' && (c.stopped || this.through(j) || !c.awake) ? this.whereTo(j) : null;
      m.visible = c.doing?.strand && !at ? false : eye ? c.awake && c.pos.distanceTo(G.player.pos) < 24 : !!at || c.awake;
      if (at && (c.home || at !== c.pos)) m.position.copy(at).setY((c.home ? c.home.door.outside.y : c.low ? at.y : 0) + 2 + Math.sin(t * 2.5 + id.length) * 0.03);
      else if (c.awake) m.position.copy(c.pos).setY(c.pos.y + c.body.H * (c.state === 'seated' ? 0.82 : 1.08) + 0.14 + Math.sin(t * 2.5 + id.length) * 0.03);
      if (kind === 'deliver') { m.userData.dim = j === nx ? 1 : 0.7; if (j === nx) G.arrows.put('next-door', 'deliver', m.position, c.name.split(' ')[0]); }
    }
  }

  /* ------------------------------------------------------------ on paper */

  /** One line about how it wants to be carried, as things stand. */
  state(j) {
    const G = this.game, c = this.byId(j.to), bits = [];
    if (j.anon) return `“${j.label}”`;
    if (j.glass) bits.push(j.crack >= 2 ? 'in several pieces' : j.crack >= 1 ? 'chipped · walk' : 'glass · walk');
    if (j.size >= 4) bits.push('heavy · no running');
    if (j.hot) bits.push(G.day > j.day || G.hour > (j.hotTo ?? 99) ? 'cold' : (j.hotTo ?? 99) - G.hour > 0.8 ? 'hot' : 'still warm');
    if (j.stopped && !j.mended) bits.push('stopped');
    if (j.by && G.day === j.day) bits.push(G.hour > j.by ? 'late' : `by ${clock(j.by)}`); else if (j.due < G.day) bits.push('late');
    if (j.high) bits.push('top window, or the slot');
    if (j.quiet) bits.push(`not in front of ${this.first(j.quiet)}`);
    if (j.sign) bits.push('to be signed for');
    if (j.turn) bits.push('before they run down');
    return bits.length ? bits.join(' · ') : '';
  }
  heading() { const s = this.round.stride; return `<span>Satchel ${this.used}/${this.cap}</span>${s ? `<em class="stride" title="In step">${'◆'.repeat(s)}<i>${'◆'.repeat(5 - s)}</i></em>` : ''}`; }
  satchel(where) {
    const bag = this.carrying(), nx = this.next(), row = (j) => { const c = this.byId(j.to), st = this.state(j); return `<li class="${j === nx ? 'next' : ''}"><b>${j.item}</b>${j.anon ? '' : ` for ${c.name}`}<small>${[c.stopped && !j.anon ? this.restingPlace(c).sub : j.anon ? '' : this.through(j) ? (c.home ? c.home.name : c.low ? 'the red boat' : 'the tin by the crates') : where(c), st].filter(Boolean).join(' · ')}</small></li>`; };
    return bag.slice(0, 4).map(row).join('') + (bag.length > 4 ? `<li><small>and ${bag.length - 4} more</small></li>` : '') + this.dead.carried() + (this.out ? `<li><b>${this.out.job.item}</b> with Tamsin<small>on the run</small></li>` : '');
  }
  /** Something about the post that this person has been wanting to say. */
  remark(c) {
    const day = this.game.day, k = KEY_OF[c.dna.id];
    for (const p of PIECES) if (p.lapse && p.lapse[0] === k && ['lapse', 'held'].includes(this.pieces[p.id]?.end) && this.pieces[p.id].day < day && !this.pieces[p.id].said) { this.pieces[p.id].said = 1; return p.lapse[1]; }
    for (const p of PIECES) if (p.after && p.after[0] === k && this.pieces[p.id]?.end === 'given' && this.pieces[p.id].day < day && !this.pieces[p.id].said) { this.pieces[p.id].said = 1; return p.after[1]; }
    const m = (c.memory || []).filter((e) => HEARD[e.kind] && !e.said && day - e.day <= 6 && (e.kind === 'clean' ? true : day > e.day)).pop(); if (!m) return null; m.said = true;
    const l = HEARD[m.kind], line = l[(c.dna.seed + m.day) % l.length], it = m.item ? the(m.item) : 'it'; const s = line.replaceAll('{it}', it).replaceAll('{x}', m.who ? this.first(m.who) : 'them'); return s[0].toUpperCase() + s.slice(1);
  }
  ending() { const n = this.round.cleans, out = []; if (n >= 8) out.push('People still set their kettles by you.'); const d = this.dead.ending(); if (d) out.push(d); if ((this.game.high?.S.tops || 0) >= 4) out.push('One or two windows are left open at the top, in case.'); return out; }

  save() { return { jobs: this.jobs, delivered: this.delivered, genDay: this.genDay, out: this.out && { ...this.out, job: { id: this.out.job.id } }, pieces: this.pieces, told: this.told, gains: this.gains.save(), round: this.round.save(), dead: this.dead.save() }; }
  load(s) {
    if (!s) return; this.jobs = (s.jobs || []).map((j) => ({ due: j.day, ...j, ...(j.state === 'taken' && { state: 'carrying' }) })); /* (in the middle of a chase: move/chase.js) */ this.delivered = s.delivered || 0; this.genDay = s.genDay || 0; this.pieces = s.pieces || {}; this.told = s.told || {};
    this.out = s.out ? { ...s.out, job: this.jobs.find((j) => j.id === s.out.job.id) } : null; if (this.out && !this.out.job) this.out = null; this.gains.load(s.gains); this.round.load(s.round); this.dead.load(s.dead);
  }
  reset() { this.jobs = []; this.delivered = 0; this.genDay = 0; this.out = null; this.pieces = {}; this.told = {}; this.gains.reset(); this.round.reset(); this.dead.reset(); }
}
