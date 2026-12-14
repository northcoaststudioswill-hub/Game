// Yard pieces: the garden and town things you can buy in build mode that do something, most of them nicer with two.
//  • Garden swing: a seat for two that sways while you sit. Swing together once a day to grow closer.
//  • Picnic table: four seats. Sit down together and share whatever snacks you've got for full hearts.
//  • Telescope: stars and constellations after dark, little sights around the valley by day.
//  • Wishing well: toss in a coin, make a wish. Now and then a wish comes back as a glint of coins.
//  • Wind chimes and a birdbath: they just make the place nicer (chimes in the breeze, birds stopping by).
import { fmtMoney } from '../core/util.js';
import { ITEMS } from '../data/items.js';
import { firstName } from '../core/names.js';
import { PROPS } from '../world/layout.js';
import { propBaseY } from '../world/world.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const TYPES = new Set(['swingSeat', 'picnicTable', 'telescope', 'wishingWell', 'windChime', 'birdbath', 'bench', 'hammock', 'produceStall']);
// what a market stall can sell: food, catches, pickings and crafts (not tools, keepsakes, research or decor)
export const SELLABLE = (k) => { const I = ITEMS[k]; return !!I && I.value > 0 && !I.key && !I.research && !I.decor && !['bait', 'parcel', 'lost_parcel', 'bandage', 'feed', 'wood', 'stone', 'clay', 'reeds', 'brass', 'alloy'].includes(k); };
const HAMMOCK = ['The sky goes by, one cloud at a time.', 'Somebody\'s foot is in somebody\'s face. Nobody minds.', 'The hammock creaks. Neither of you moves.', 'A leaf drifts down and lands on you both.'];
const HAMMOCK_NIGHT = ['Stars, more of them every minute you look.', 'A shooting star. You both point at once.', 'The lanterns in town go out one by one.'];
const BUY = ['Oh, these look lovely.', 'Fresh? Wonderful. I\'ll take one.', 'Just what I came out for.', 'Don\'t mind if I do.', 'I\'ve been hoping someone would sell these.'];
const BUY_TWO = ['You two make a good team behind there.', 'Service with two smiles!', 'Best stall in town, and the friendliest.'];
const STARS = [
  'The Kettle: four bright stars and a curl of steam.', 'The Sleepy Fox, nose tucked under its tail.', 'The Lantern Bearer, walking west all night.',
  'The Two Boats, side by side on a sea of dark.', 'The Little Bell, which seems to twinkle in time.', 'A smudge of light that turns out to be a whole cloud of stars.',
  'The moon, close enough to count the craters.', 'A shooting star. Make a wish – quick!',
];
const SIGHTS = [
  'A gull steals a chip off the pier. The culprit gets away.', 'Somebody\'s washing on a line, flapping like flags.', 'The lighthouse keeper\'s cat asleep on a windowsill.',
  'Far up the mountain road, a goat looking straight back at you.', 'A heron standing very still in the shallows.', 'Smoke from the bakery chimney, curling up in a perfect spiral.',
];
const WISHES = ['You wish for sunny days.', 'You wish for a big catch tomorrow.', 'You wish everyone in town a good night\'s sleep.', 'You wish for more days like this one.', 'You keep the wish a secret.', 'You wish for a pet that does tricks.'];

export class Yard {
  constructor(game) { this.game = game; this.list = []; this.t = 0; this.chimeT = 4; }
  added(it) {
    const g = this.game, t = it.rec.t; if (!TYPES.has(t)) return false;
    const id = 'toy_' + it.rec.id, { x, z, rot } = it.rec, y = it.y, c = Math.cos(rot), s = Math.sin(rot);
    const at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    it.yard = { t, day: -1, seen: {} };
    if (t === 'swingSeat') {
      it.swing = { obj: it.obj.getObjectByName('seat'), amp: 0, a: 0, both: 0 };
      it.seats = [-0.45, 0.45].map((lx) => { const [sx, sz] = at(lx, 0); return { x: sx, z: sz, x0: sx, z0: sz, y0: y + 0.04, y: y + 0.04, rot, out: 0.95, yard: it }; });
      g.interactions.add({ id, pos: { x, y: y + 0.6, z }, r: 2.2, prio: 0.6, noAnim: true, label: (p) => this.seatLabel(p, it, '🪢 Sit on the swing'), act: (p) => this.sit(p, it) });
    } else if (t === 'picnicTable') {
      it.seats = [];
      for (const lz of [-0.7, 0.7]) for (const lx of [-0.45, 0.45]) { const [sx, sz] = at(lx, lz); it.seats.push({ x: sx, z: sz, y: y + 0.0, rot: lz < 0 ? rot : rot + Math.PI, out: -0.55, yard: it }); }
      it.pic = { both: 0, solo: 0 };
      g.interactions.add({ id, pos: { x, y: y + 0.6, z }, r: 2.3, prio: 0.6, noAnim: true, label: (p) => this.seatLabel(p, it, '🧺 Sit at the picnic table'), act: (p) => this.sit(p, it) });
    } else if (t === 'bench') { // a bench you put down: anyone can sit, residents included
      it.seats = [-0.45, 0.45].map((lx) => { const [sx, sz] = at(lx, 0.1); return { x: sx, z: sz, y: y - 0.05, rot, out: 0.9, yard: it }; });
      g.interactions.add({ id, pos: { x, y: y + 0.5, z }, r: 1.9, prio: 0.6, noAnim: true, label: (p) => this.seatLabel(p, it, '🪑 Sit on the bench'), act: (p) => this.sit(p, it) });
    } else if (t === 'hammock') {
      it.ham = { obj: it.obj.getObjectByName('bed'), amp: 0, a: 0, both: 0 };
      it.seats = [-0.42, 0.42].map((lx) => { const [sx, sz] = at(lx, 0); return { x: sx, z: sz, y: y + 0.82, rot, out: 0.95, yard: it }; });
      g.interactions.add({ id, pos: { x, y: y + 0.8, z }, r: 2.1, prio: 0.6, noAnim: true, label: (p) => this.seatLabel(p, it, '🏝️ Lie in the hammock'), act: (p) => this.sit(p, it) });
    } else if (t === 'produceStall') {
      it.rec.stock = it.rec.stock || {}; it.stallT = { day: -1, sold: 0, coins: 0, both: -1 };
      const [fx, fz] = at(0, 1.45); it.front = { x: fx, z: fz };
      g.interactions.add({ id, pos: { x, y: y + 0.9, z }, r: 2.4, prio: 0.6, label: (p) => this.stallLabel(p, it), act: (p) => this.stock(p, it) });
    } else if (t === 'telescope') {
      it.scope = { by: [-99, -99] };
      g.interactions.add({ id, pos: { x, y: y + 1, z }, r: 1.8, prio: 0.6, label: () => '🔭 Look through the telescope', act: (p) => this.look(p, it) });
    } else if (t === 'wishingWell') {
      g.interactions.add({ id, pos: { x, y: y + 0.6, z }, r: 2.0, prio: 0.6, label: () => '🪙 Toss a coin and make a wish · ◈1', act: (p) => this.wish(p, it) });
    } else if (t === 'windChime') {
      it.chimes = it.obj.getObjectByName('chimes');
    } else if (t === 'birdbath') {
      it.roost = [x, z, 2.4, 'sparrow']; if (g.life) (g.life.extraRoosts || (g.life.extraRoosts = [])).push(it.roost);
    }
    this.list.push(it);
    if (g.townLife) g.townLife.addBuilt(it);
    return true;
  }
  removed(it) {
    const g = this.game; if (!it.yard) return;
    if (g.townLife) g.townLife.removeBuilt(it);
    if (it.rec.stock) { const o = g.players.find((p) => p && p.slot === it.rec.by) || g.players.find(Boolean); for (const [k, n] of Object.entries(it.rec.stock)) if (o && n > 0) o.give(k, n); it.rec.stock = {}; } // unsold goods come back
    for (const p of g.players) if (p && p.benchAt && p.benchAt.b.yard === it && g.cozy) { p.emote = null; g.cozy.standUp(p); }
    if (it.roost && g.life && g.life.extraRoosts) g.life.extraRoosts = g.life.extraRoosts.filter((r) => r !== it.roost);
    this.list = this.list.filter((x) => x !== it);
  }
  // ------------------------------------------------------------ seats
  sitters(it) { return this.game.players.filter((p) => p && p.benchAt && p.benchAt.b.yard === it); }
  free(it) {
    const g = this.game, taken = g.players.filter((q) => q && q.benchAt).map((q) => q.benchAt.b);
    if (g.townLife) for (const s of g.townLife.busy.keys()) if (s.it === it && s.seat) taken.push(s.seat); // a resident is sitting there (or on the way)
    return it.seats.filter((s) => !taken.includes(s));
  }
  seatLabel(p, it, text) {
    if (p.benchAt && p.benchAt.b.yard === it) return null;
    if (!this.free(it).length) return null;
    const q = this.game.partnerOf(p); return q && q.benchAt && q.benchAt.b.yard === it ? `${text.split(' ')[0]} Sit beside ${q.name}` : text;
  }
  sit(p, it) {
    const g = this.game, f = this.free(it); if (!f.length || !g.cozy || p.mode !== 'foot' || p.carry) return;
    const seat = f.sort((a, b) => Math.hypot(a.x - p.pos.x, a.z - p.pos.z) - Math.hypot(b.x - p.pos.x, b.z - p.pos.z))[0];
    g.cozy.sitAt(p, seat);
  }
  // ------------------------------------------------------------ telescope
  look(p, it) {
    const g = this.game, h = g.state.hour, night = h >= 20 || h < 5, S = it.scope;
    p.yaw = it.rec.rot; p.anim.play('scan', 2.6); p.vel.set(0, 0, 0);
    g.caption(p, night ? `🔭 ${pick(STARS)}` : `🔭 ${pick(SIGHTS)}`);
    const q = g.partnerOf(p), day = g.state.day;
    S.by[p.slot] = this.t;
    if (q && S.by[q.slot] > this.t - 15 && it.yard.day !== day) {
      it.yard.day = day;
      g.toast(null, night ? '🔭 You take turns at the eyepiece, pointing out stars to each other.' : '🔭 You take turns at the eyepiece, spotting things to show each other.');
      if (g.together) g.together.grow(30);
    }
  }
  // ------------------------------------------------------------ wishing well
  wish(p, it) {
    const g = this.game, st = g.state, day = st.day;
    if (st.funds < 1) { g.toast(p, 'Not even a coin to spare.'); return; }
    st.funds -= 1; p.anim.play('toss', 0.8); g.audio.sfx('splash', it.obj.position);
    g.caption(p, `🪙 Plink. ${pick(WISHES)}`);
    const W = it.yard.seen, q = g.partnerOf(p);
    if (W[p.slot] === day) return;
    W[p.slot] = day;
    if (Math.random() < 0.35) setTimeout(() => { const n = 5 + Math.floor(Math.random() * 16); g.addFunds(n, 'Wishing well'); g.toast(p, `✨ A glint at the bottom of the well. You fish out ${fmtMoney(n)} somebody else wished with.`); }, 1600);
    if (q && W[q.slot] === day && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 6) {
      setTimeout(() => g.toast(null, '🪙 You both wished for the same thing. You can tell.'), 1200);
      if (g.together) g.together.grow(30);
    }
  }
  // ------------------------------------------------------------ per frame
  /** The valley's own picnic tables (the meadows, the forest, the park lawn) seat four, like the ones you build. */
  addPublic() {
    const g = this.game; this.pubDone = true;
    PROPS.forEach(([t, x, z, rot], i) => {
      if (t !== 'picnicTable') return;
      this.added({ rec: { t, x, z, rot, id: 'pub' + i }, y: propBaseY((a, b) => g.world.height(a, b), t, x, z, rot) + 0.03, obj: null, cols: [], pub: true });
    });
  }
  update(dt) {
    const g = this.game; this.t += dt; this.chimeT -= dt;
    if (!this.pubDone) this.addPublic();
    const day = g.state.day, players = g.players.filter(Boolean);
    let nearChime = null;
    for (const it of this.list) {
      if (it.seats) { const on = this.sitters(it).length > 0; for (const c of it.cols) if (c.seat) c.enabled = !on; }
      if (it.swing) this.swing(it, dt, day);
      else if (it.ham) this.hammock(it, dt, day);
      else if (it.pic) this.picnic(it, dt, day);
      else if (it.chimes) {
        const w = 0.5 + 0.5 * Math.sin(this.t * 0.37 + it.rec.id);
        it.chimes.rotation.z = Math.sin(this.t * 2.1 + it.rec.id) * 0.08 * w; it.chimes.rotation.x = Math.sin(this.t * 1.7) * 0.05 * w;
        if (!nearChime && players.some((p) => p.loc === 'world' && Math.hypot(p.pos.x - it.rec.x, p.pos.z - it.rec.z) < 12)) nearChime = it;
      }
    }
    if (nearChime && this.chimeT <= 0) { this.chimeT = 6 + Math.random() * 9; g.audio.sfx('chime', nearChime.obj.position); }
  }
  swing(it, dt, day) {
    const S = it.swing, who = this.sitters(it), want = who.length ? (who.length > 1 ? 0.3 : 0.22) : 0;
    S.amp += (want - S.amp) * Math.min(1, dt * (want ? 0.6 : 1.2)); S.a += dt * 1.7;
    const ang = Math.sin(S.a) * S.amp, L = 1.78, fwd = Math.sin(ang) * L, up = (1 - Math.cos(ang)) * L, rot = it.rec.rot;
    if (S.obj) S.obj.rotation.x = -ang;
    for (const s of it.seats) { s.x = s.x0 + Math.sin(rot) * fwd; s.z = s.z0 + Math.cos(rot) * fwd; s.y = s.y0 + up; }
    if (who.length > 1) {
      S.both += dt;
      if (S.both > 4 && it.yard.day !== day) {
        it.yard.day = day; const g = this.game;
        g.toast(null, `🪢 ${who[0].name} and ${who[1].name} swing side by side, feet off the ground.`); g.caption(null, pick(['Neither of you says much. You don\'t need to.', 'Higher! …No, that\'s high enough.', 'The world goes back and forth, slow and easy.']));
        if (g.together) g.together.grow(40);
      }
    } else S.both = 0;
  }
  hammock(it, dt, day) {
    const g = this.game, S = it.ham, who = this.sitters(it), want = who.length ? (who.length > 1 ? 0.07 : 0.05) : 0.015;
    S.amp += (want - S.amp) * Math.min(1, dt * 0.8); S.a += dt * 1.1;
    const ang = Math.sin(S.a) * S.amp; if (S.obj) S.obj.rotation.x = ang;
    for (const s of it.seats) s.y = it.y + 0.82 - Math.abs(ang) * 0.3;
    for (const p of who) if (p.rec.health < p.rec.maxHealth && Math.random() < dt / 20) p.rec.health += 1; // a slow rest
    if (who.length > 1) {
      S.both += dt;
      if (S.both > 5 && it.yard.day !== day) {
        it.yard.day = day; const h = g.state.hour, night = h >= 20 || h < 5;
        g.toast(null, `🏝️ ${who[0].name} and ${who[1].name} squeeze into the hammock together.`); g.caption(null, pick(night ? HAMMOCK_NIGHT : HAMMOCK));
        if (g.together) g.together.grow(40);
      }
    } else S.both = 0;
  }
  // ------------------------------------------------------------ market stall
  stockCount(it) { let n = 0; for (const v of Object.values(it.rec.stock || {})) n += v; return n; }
  bestSellable(p) { let best = null, bn = 0; for (const [k, n] of Object.entries(p.rec.inv)) if (n > bn && SELLABLE(k)) { best = k; bn = n; } return best; }
  minders(it) { return this.game.players.filter((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - it.rec.x, p.pos.z - it.rec.z) < 4.5); }
  stallLabel(p, it) {
    const n = this.stockCount(it), k = this.bestSellable(p);
    if (k) return `🧺 Put ${ITEMS[k].name} on the stall${n ? ` · ${n} for sale` : ''}`;
    return n ? `🧺 ${n} for sale · ${fmtMoney(it.stallT.coins)} taken today` : null;
  }
  /** Move up to ten of whatever you have most of onto the stall. */
  stock(p, it) {
    const g = this.game, k = this.bestSellable(p); if (!k) return;
    const n = Math.min(10, p.rec.inv[k]); p.give(k, -n); it.rec.stock[k] = (it.rec.stock[k] || 0) + n;
    p.anim.play('interact', 0.6); g.audio.sfx('pickup', it.obj.position);
    g.toast(p, `🧺 ${n} ${ITEMS[k].name} out on the stall. Residents passing by will stop to buy.`);
  }
  /** A resident at the counter buys one thing. Minding the stall gets a better price; minding it together, better still. */
  sell(n, it) {
    const g = this.game, S = it.stallT, day = g.state.day, keys = Object.keys(it.rec.stock).filter((k) => it.rec.stock[k] > 0);
    if (S.day !== day) { S.day = day; S.sold = 0; S.coins = 0; }
    const who = this.minders(it), two = who.length > 1;
    if (!keys.length) { if (g.reactions && who.length) g.reactions.say(n, 'Sold out? Next time, then!', 3); return false; }
    const k = keys.sort((a, b) => ITEMS[b].value - ITEMS[a].value)[Math.floor(Math.random() * Math.min(3, keys.length))];
    it.rec.stock[k] -= 1; if (it.rec.stock[k] <= 0) delete it.rec.stock[k];
    const price = Math.max(3, Math.round(ITEMS[k].value * (two ? 1.5 : who.length ? 1.25 : 1)));
    g.addFunds(price, 'Market stall'); S.sold += 1; S.coins += price;
    g.audio.sfx('coin', it.obj.position); n.anim.play('nod', 1.2);
    if (who.length) {
      if (g.reactions) g.reactions.say(n, two && Math.random() < 0.5 ? pick(BUY_TWO) : pick(BUY), 3);
      g.toast(null, `🧺 ${firstName(n)} bought ${ITEMS[k].name} · +${fmtMoney(price)}${two ? ' · together' : ''}`);
      for (const p of who) g.npcs.befriend(n.id, p.slot, two ? 0.08 : 0.05);
      if (two && S.both !== day && S.sold >= 3) { S.both = day; g.toast(null, '🧺 Three sales already. Running a stall is more fun with two.'); if (g.together) g.together.grow(30); }
    }
    if (!this.stockCount(it) && who.length) setTimeout(() => g.toast(null, '🧺 Sold out!'), 1200);
    return true;
  }
  rows() {
    const r = []; for (const it of this.list) if (it.rec.t === 'produceStall') { const n = this.stockCount(it); r.push({ label: `🧺 Your market stall: ${n ? `${n} for sale` : 'empty'}`, sub: it.stallT.day === this.game.state.day && it.stallT.sold ? `${it.stallT.sold} sold today for ${fmtMoney(it.stallT.coins)}.` : 'Stock it from your bag. Stand by it together for better prices.' }); }
    return r;
  }
  picnic(it, dt, day) {
    const g = this.game, P = it.pic, who = this.sitters(it), all = g.players.filter(Boolean);
    if (who.length && who.length === all.length) P.both += dt; else P.both = 0;
    if (P.both < 3 || it.yard.day === day) return;
    it.yard.day = day;
    const snack = (p) => Object.keys(p.rec.inv).find((k) => ITEMS[k] && p.rec.inv[k] > 0 && g.kitchen && g.kitchen.isEdible(k));
    const shared = [];
    for (const p of who) { const k = snack(p); if (k) { p.give(k, -1); shared.push(ITEMS[k].name.toLowerCase()); } }
    if (shared.length) {
      for (const p of who) p.rec.health = p.rec.maxHealth;
      // two of the same snack read as "two honey buns", not "honey bun and honey bun"
      const said = shared.length === 2 && shared[0] === shared[1] ? `two ${/(s|sh|ch|x)$/.test(shared[0]) ? shared[0] + 'es' : /[^aeiou]y$/.test(shared[0]) ? shared[0].slice(0, -1) + 'ies' : shared[0] + 's'}` : shared.join(' and ');
      g.toast(null, `🧺 ${who.length > 1 ? 'You share a picnic' : 'A picnic for one'}: ${said}. Hearts full.`);
      if (g.cozy) g.cozy.tick('picnic');
    } else { for (const p of who) p.rec.health = Math.min(p.rec.maxHealth, p.rec.health + 1); g.toast(null, who.length > 1 ? '🧺 You sit and chat a while. Next time, bring snacks!' : '🧺 A quiet sit. Bring a snack next time.'); }
    if (who.length > 1 && g.together) g.together.grow(60);
  }
}
