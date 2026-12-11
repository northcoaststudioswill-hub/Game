// Borneo – the valley's online everything-shop, opened from a home computer (the Borneo terminal).
// Shop: every furniture piece, plus Borneo exclusives; orders land in that house's storage the next morning.
// Deals: three pieces a day at 30% off. Styles: wallpaper and floor patterns (unlocked for every house at once).
// Homes: houses for sale around the map. Stays: rent out the houses you don't live in, priced by how they're
// furnished. Sell: list things from your pack at better-than-shop prices; they sell overnight.
// Gigs: design briefs from valley folk – furnish a room in any of your houses to match, get paid.
import { FURNITURE, FURN_ORDER, CATS } from './homedecor.js';
import { SETS } from '../data/collections.js';
import { seasonOf, SEASONS } from './seasons.js';
const PLAIN = FURN_ORDER.filter((t) => !FURNITURE[t].set && !FURNITURE[t].fig && !FURNITURE[t].crafted && !FURNITURE[t].archive && !FURNITURE[t].painted), SHOPCATS = CATS.filter(([c]) => c !== 'figs');
import { WALL_PATTERNS, FLOOR_PATTERNS } from '../render/patterns.js';
import { HOUSES, HOUSE_IDS, STORY_NAMES } from '../data/houses.js';
import { ITEMS } from '../data/items.js';
import { fmtMoney, rng } from '../core/util.js';

const RUGS = ['rug', 'roundRug', 'stripeRug'];
export const GIGS = [
  { id: 'nook', title: 'A reading nook', who: 'Pippa, a bookworm on the coast', needs: [[['bookcase'], 1], [['armchair'], 1], [['lamp'], 1], [RUGS, 1]], pay: 350 },
  { id: 'music', title: 'A music room', who: 'The Driftwood Inn band', needs: [[['piano'], 1], [['gramophone'], 1], [['radio'], 1]], pay: 650 },
  { id: 'pets', title: 'A pet paradise', who: 'Rosa, who has four cats', needs: [[['petBed'], 1], [['petBowl'], 1], [['catTree'], 1], [['toyBox'], 1]], pay: 450 },
  { id: 'green', title: 'Greenhouse vibes', who: 'Fennel & Co.\'s plant buyer', needs: [[['pottedTree', 'monstera'], 1], [['plant'], 2], [['plantStand'], 1], [['wallPlanter'], 1]], pay: 420 },
  { id: 'gallery', title: 'A gallery wall', who: 'An art collector from the city', needs: [[['artSea'], 1], [['artHills'], 1], [['artSpires'], 1], [['mirror'], 1]], pay: 700 },
  { id: 'tea', title: 'A tea-party corner', who: 'Bettina from the bakery', needs: [[['table'], 1], [['chair'], 2], [['teaSet'], 1], [['candles'], 1]], pay: 380 },
  { id: 'den', title: 'A games den', who: 'Dash, obviously', needs: [[['arcade'], 1], [['sectional', 'sofa'], 1], [['neonSign'], 1], [['lavaLamp'], 1]], pay: 950 },
  { id: 'suite', title: 'A grand bedroom', who: 'A honeymooning couple', needs: [[['fourPoster'], 1], [['dresser'], 1], [['mirror'], 1], [RUGS, 1]], pay: 1100 },
  { id: 'fireside', title: 'A fireside lounge', who: 'Agnes, who is always cold', needs: [[['fireplace'], 1], [['armchair'], 2], [RUGS, 1], [['clock', 'wallClock'], 1]], pay: 850 },
  { id: 'office', title: 'A home office', who: 'The Courier Depot manager', needs: [[['computer'], 1], [['writingDesk'], 1], [['bookcase'], 1], [['tableLamp'], 1]], pay: 520 },
];
const SELL_MULT = 1.4;

export class Borneo {
  constructor(game) { this.game = game; game.bus.on('newDay', () => this.morning()); }
  get data() {
    const st = this.game.state;
    return st.borneo || (st.borneo = { orders: [], patterns: {}, listings: [], gigs: null, done: {}, spent: 0, sold: 0, rating: 0, reviews: 0 });
  }
  // ------------------------------------------------------------ daily stuff
  deals() { const r = rng(this.game.state.day * 7919 + 13), pool = PLAIN.slice(), out = []; while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return out; }
  price(t) { return Math.round(FURNITURE[t].cost * (this.deals().includes(t) ? 0.7 : 1)); }
  gigs() {
    const d = this.data, day = this.game.state.day, block = Math.floor(day / 3);
    if (!d.gigs || d.gigs.block !== block) {
      const r = rng(block * 4421 + 7), pool = GIGS.filter((x) => !d.done[x.id] || d.done[x.id] < block - 2), ids = [];
      while (ids.length < 3 && pool.length) ids.push(pool.splice(Math.floor(r() * pool.length), 1)[0].id);
      d.gigs = { block, ids, paid: [] };
    }
    return d.gigs.ids.map((id) => GIGS.find((x) => x.id === id));
  }
  /** Best progress on a gig across every house you own: [met, total, houseId]. */
  gigProgress(gig) {
    const H = this.game.houses; let best = [0, gig.needs.length, null];
    for (const id of H.ownedIds()) {
      const items = H.decorAt(id).data.items, have = (ts) => items.filter((r) => ts.includes(r.t)).length;
      const met = gig.needs.filter(([ts, n]) => have(ts) >= n).length;
      if (met > best[0]) best = [met, gig.needs.length, id];
    }
    return best;
  }
  morning() {
    const g = this.game, d = this.data, H = g.houses, day = g.state.day;
    const due = d.orders.filter((o) => o.day < day); d.orders = d.orders.filter((o) => o.day >= day);
    if (due.length) {
      for (const o of due) { const dec = H.decorAt(o.house) || g.homeDecor; dec.data.stored[o.t] = (dec.data.stored[o.t] || 0) + 1; }
      const where = [...new Set(due.map((o) => H.name(o.house)))].join(' and ');
      g.toast(null, `📦 Borneo delivery: ${due.length === 1 ? `your ${FURNITURE[due[0].t].name.toLowerCase()} is` : `${due.length} parcels are`} in storage at ${where}.`, 'big');
    }
    const sold = d.listings.filter((l) => l.day < day); d.listings = d.listings.filter((l) => l.day >= day);
    if (sold.length) { const sum = sold.reduce((a, l) => a + l.price * l.n, 0); g.state.funds += sum; d.sold += sum; g.toast(null, `💰 Sold on Borneo overnight: ${sold.map((l) => `${l.n}× ${ITEMS[l.item].name}`).join(', ')} · +${fmtMoney(sum)}`, 'money'); }
  }
  // ------------------------------------------------------------ app
  open(p, at) {
    const g = this.game; if (p.build) g.builder.close(p);
    this.at = at || p.loc; p.borneoAt = this.at;
    if (!this.data.welcomed) { this.data.welcomed = true; g.banner(p, '🌿 Borneo', 'Everything for the valley, delivered by morning. Shop, sell, rent out your homes and take design gigs.'); }
    this.page(p, 'home'); g.audio.sfx('chime');
  }
  show(p, sub, text, options, sel = 0) {
    const g = this.game;
    p.dialog = { kind: 'shop', theme: 'borneo', title: 'borneo', sub: `${sub} · ${fmtMoney(g.state.funds)}`, text, sel, options, prev: null };
  }
  back(p, to = 'home') { return { label: '‹ Back', fn: () => this.page(p, to) }; }
  page(p, name, arg) {
    const g = this.game, d = this.data, H = g.houses;
    const go = (n, a) => () => { g.audio.sfx('tick'); this.page(p, n, a); };
    if (name === 'home') {
      const gigs = this.gigs(), ready = gigs.filter((x) => !d.gigs.paid.includes(x.id) && this.gigProgress(x)[0] === x.needs.length).length;
      return this.show(p, 'Home', `Good ${g.state.hour < 12 ? 'morning' : g.state.hour < 18 ? 'afternoon' : 'evening'}! Orders placed today arrive in this house's storage tomorrow morning.`, [
        { label: `${SETS[Object.keys(SETS).find((k) => SETS[k].season === seasonOf(g.state.day))].icon} Seasonal collection: ${SETS[Object.keys(SETS).find((k) => SETS[k].season === seasonOf(g.state.day))].name}`, hint: 'Four pieces, this season only. Put the whole set in one house for a bonus.', fn: go('season') },
        { label: `🌠 Starfall collection${(p.rec.inv.starbit || 0) ? ` · ${p.rec.inv.starbit} star fragments` : ''}`, hint: 'Paid for with star fragments caught on meteor-shower nights.', fn: go('starfall') },
        { label: '🛋️ Shop furniture', hint: 'Every piece in the valley catalogue – and Borneo exclusives.', fn: go('shop', 0) },
        { label: `🔥 Today's deals · 30% off`, hint: this.deals().map((t) => FURNITURE[t].name).join(' · '), fn: go('deals') },
        { label: '🎨 Wallpaper & floors', hint: 'Patterns for every house you own, unlocked at once.', fn: go('styles') },
        { label: '🏡 Homes for sale', hint: 'Bigger, nicer homes around the valley.', fn: go('homes') },
        { label: `🛏️ Borneo Stays${H.rentedIds().length ? ` · ${H.rentedIds().length} listed` : ''}`, hint: 'Rent out the homes you don\'t sleep in. Nicer rooms earn more.', fn: go('stays') },
        { label: `💰 Sell on Borneo${d.listings.length ? ` · ${d.listings.length} listed` : ''}`, hint: `List things from your pack for ${Math.round((SELL_MULT - 1) * 100)}% more than the shops pay. They sell overnight.`, fn: go('sell') },
        { label: `✏️ Design gigs${ready ? ` · ${ready} ready to deliver!` : ''}`, hint: 'Furnish a room to a client\'s brief in any of your homes, then deliver the photos.', fn: go('gigs') },
        { label: `📦 Orders${d.orders.length ? ` · ${d.orders.length} on the way` : ''}`, fn: go('orders') },
        { label: 'Log off', fn: () => g.dialogue.close(p) },
      ]);
    }
    if (name === 'season' || name === 'starfall') {
      const si = seasonOf(g.state.day), cur = Object.keys(SETS).find((k) => SETS[k].season === si), key = name === 'starfall' ? 'star' : cur, S = SETS[key], frag = p.rec.inv.starbit || 0;
      const opts = S.pieces.map((t) => { const f = FURNITURE[t], pr = f.cost; return { label: `${f.icon} ${f.name} · ${fmtMoney(pr)}${f.stars ? ` + ${f.stars} ⭐` : ''}`, hint: f.stars ? `${frag}/${f.stars} star fragments in your pack.` : `${f.colors.length} glazes · in season until the end of ${SEASONS[si].name}.`, disabled: g.state.funds < pr || (f.stars && frag < f.stars), fn: () => this.order(p, t, name, 0) }; });
      if (name === 'season') { const nx = Object.keys(SETS).find((k) => SETS[k].season === (si + 1) % 4); opts.push({ label: `Next season: ${SETS[nx].icon} ${SETS[nx].name}`, hint: SETS[nx].blurb, disabled: true, fn: () => {} }); }
      opts.push(this.back(p));
      return this.show(p, name === 'starfall' ? 'Starfall' : S.name, `${S.icon} ${S.blurb} ${name === 'starfall' ? 'On clear nights, watch for a meteor shower and press Interact as a star falls to catch a fragment.' : 'Place all four in one house for a set bonus.'}`, opts);
    }
    if (name === 'shop' || name === 'deals') {
      const deals = this.deals(), ci = arg || 0, [ck, cname] = SHOPCATS[ci];
      const list = name === 'deals' ? deals : PLAIN.filter((t) => FURNITURE[t].cat === ck);
      const turn = (k) => () => { g.audio.sfx('tick'); this.page(p, 'shop', (ci + k + SHOPCATS.length) % SHOPCATS.length); };
      const opts = name === 'shop' ? [{ label: `◂ ${cname} ▸`, hint: '[left] [right] to change aisle.', fn: turn(1), alt: turn(-1) }] : [];
      for (const t of list) {
        const f = FURNITURE[t], pr = this.price(t), deal = deals.includes(t);
        opts.push({ label: `${f.icon} ${f.name}${f.borneo ? ' ✨' : ''} · ${deal ? `<s>${fmtMoney(f.cost)}</s> ` : ''}${fmtMoney(pr)}`, hint: `${f.borneo ? 'Borneo exclusive. ' : ''}${f.colors.length} glazes · arrives at ${H.name(p.borneoAt || this.at || 'home')} tomorrow morning.`,
          disabled: g.state.funds < pr, fn: () => this.order(p, t, name, ci) });
      }
      opts.push(this.back(p));
      return this.show(p, name === 'deals' ? 'Today\'s deals' : 'Shop', name === 'deals' ? 'Three pieces, 30% off, today only. New deals every morning.' : '✨ marks Borneo exclusives. Choose a piece to order it.', opts, name === 'shop' ? 1 : 0);
    }
    if (name === 'styles') {
      const opts = [];
      for (const [pfx, P, label] of [['w_', WALL_PATTERNS, '🌸 Wallpaper'], ['f_', FLOOR_PATTERNS, '🔲 Floor']]) for (const [k, v] of Object.entries(P)) {
        if (k === 'plain') continue; const own = d.patterns[pfx + k];
        opts.push({ label: `${label}: ${v.name} · ${own ? '✓ owned' : fmtMoney(v.price)}`, disabled: !own && g.state.funds < v.price, hint: own ? 'Pick it in the decorating catalogue ([down] while decorating).' : 'Unlocks it for every house you own.',
          fn: () => { if (own) return; g.state.funds -= v.price; d.patterns[pfx + k] = true; d.spent += v.price; g.audio.sfx('coin'); g.toast(p, `${v.name} unlocked – choose it in the decorating catalogue.`, 'money'); this.page(p, 'styles'); } });
      }
      opts.push(this.back(p));
      return this.show(p, 'Wallpaper & floors', 'Patterns take the glaze colour you choose for the walls or floor.', opts);
    }
    if (name === 'homes') {
      const opts = HOUSE_IDS.map((id) => {
        const h = HOUSES[id], own = H.owns(id), open = H.unlocked(id);
        return { label: `🏡 ${h.name} · ${own ? '✓ yours' : open ? fmtMoney(h.price) : '🔒 ' + fmtMoney(h.price)}`, hint: `${h.where}. ${own ? 'Yours – decorate it, sleep there, or rent it out.' : open ? h.blurb : `Listed ${STORY_NAMES[h.story]}.`}`, fn: go('house', id) };
      });
      opts.push(this.back(p));
      return this.show(p, 'Homes for sale', 'Every listing is a real house – go and have a look round before you buy. Open-house viewings any time.', opts);
    }
    if (name === 'house') {
      const id = arg, h = HOUSES[id], own = H.owns(id), open = H.unlocked(id), I = g.interiors.get(id).def;
      const opts = [];
      if (!own) opts.push({ label: open ? `🔑 Buy it · ${fmtMoney(h.price)}` : `🔒 Listed ${STORY_NAMES[h.story]}`, disabled: !open || g.state.funds < h.price, hint: open && g.state.funds < h.price ? `You need ${fmtMoney(h.price - g.state.funds)} more. Rentals, gigs and selling on Borneo all help.` : '', fn: () => { H.buy(p, id); this.page(p, 'house', id); } });
      opts.push({ label: '📍 Pin it on my map', hint: 'Your waypoint leads there.', fn: () => { const b = g.world.buildings[id]; p.rec.pin = { x: b.door.x, z: b.door.z, name: h.name }; g.toast(p, `📍 ${h.name} pinned.`); g.audio.sfx('tick'); } });
      if (own && id !== 'home') opts.push({ label: `🛏️ Borneo Stays: ${H.data.rent[id] ? 'listed' : 'not listed'}`, fn: () => { H.data.rent[id] = !H.data.rent[id]; g.audio.sfx('tick'); this.page(p, 'house', id); } });
      opts.push(this.back(p, 'homes'));
      return this.show(p, h.name, `${h.blurb} ${I.w}×${I.d} m inside. On ${h.where}.${own ? ' It\'s yours.' : ''}`, opts);
    }
    if (name === 'stays') {
      const mine = H.ownedIds().filter((id) => id !== 'home'), opts = [];
      for (const id of mine) {
        const r = H.rate(id);
        opts.push({ label: `${H.data.rent[id] ? '✅' : '⬜'} ${H.name(id)} · ${fmtMoney(r.price)}/night · ${'★'.repeat(Math.round(r.stars))}${'☆'.repeat(5 - Math.round(r.stars))}`, hint: `${r.why} Guests don't stay on nights you sleep there yourself.`, fn: () => { H.data.rent[id] = !H.data.rent[id]; g.audio.sfx('tick'); this.page(p, 'stays'); } });
      }
      if (!mine.length) opts.push({ label: 'You don\'t have a second home yet', hint: 'Buy one under Homes for sale.', disabled: true, fn: () => {} });
      opts.push(this.back(p));
      return this.show(p, 'Borneo Stays', `Guests pay by the night. More pieces, more variety and a patterned room all raise the price and the stars. Earned so far: ${fmtMoney(H.data.earned || 0)}.`, opts);
    }
    if (name === 'sell') {
      const inv = p.rec.inv, opts = [];
      for (const [k, n] of Object.entries(inv)) {
        const it = ITEMS[k]; if (!it || !n || !it.value || it.research || it.key || it.decor) continue;
        const pr = Math.max(1, Math.round(it.value * SELL_MULT));
        opts.push({ label: `${it.name} ×${n} · ${fmtMoney(pr)} each`, hint: `Choose to list one · [left] [right] lists all ${n} (${fmtMoney(pr * n)}). Sells overnight.`,
          fn: () => this.list(p, k, 1, pr), alt: () => this.list(p, k, n, pr) });
      }
      if (!opts.length) opts.push({ label: 'Nothing in your pack to sell', disabled: true, fn: () => {} });
      opts.push(this.back(p));
      const pend = d.listings.reduce((a, l) => a + l.price * l.n, 0);
      return this.show(p, 'Sell on Borneo', `Listed: ${d.listings.length ? `${d.listings.length} lots worth ${fmtMoney(pend)}` : 'nothing yet'}. Sold so far: ${fmtMoney(d.sold)}.`, opts);
    }
    if (name === 'gigs') {
      const opts = this.gigs().map((x) => {
        const [met, tot, hid] = this.gigProgress(x), paid = d.gigs.paid.includes(x.id), ready = met === tot && !paid;
        const needs = x.needs.map(([ts, n]) => `${n > 1 ? n + '× ' : ''}${ts.map((t) => FURNITURE[t].name.toLowerCase()).join(' or ')}`).join(', ');
        return { label: `${paid ? '✓' : ready ? '📸' : '✏️'} ${x.title} · ${fmtMoney(x.pay)} · ${paid ? 'delivered' : `${met}/${tot}`}`, hint: `For ${x.who}: ${needs}.${hid && !paid ? ` Closest: ${H.name(hid)}.` : ''}`,
          disabled: paid, fn: () => { if (!ready) { g.toast(p, `Not yet – ${tot - met} thing${tot - met > 1 ? 's' : ''} missing. All in one house.`); return; } this.deliver(p, x, hid); } };
      });
      opts.push(this.back(p));
      return this.show(p, 'Design gigs', `Furnish a room to the brief in any home you own (all in the same house), then deliver the photos here. New gigs every 3 days. Rating: ${d.reviews ? `${(d.rating / d.reviews).toFixed(1)}★ from ${d.reviews}` : 'no gigs yet'}.`, opts);
    }
    if (name === 'orders') {
      const opts = d.orders.map((o) => ({ label: `📦 ${FURNITURE[o.t].icon} ${FURNITURE[o.t].name} → ${H.name(o.house)}`, hint: 'Arrives tomorrow morning.', disabled: true, fn: () => {} }));
      if (!opts.length) opts.push({ label: 'No parcels on the way', disabled: true, fn: () => {} });
      opts.push(this.back(p));
      return this.show(p, 'Orders', `Spent on Borneo so far: ${fmtMoney(d.spent)}.`, opts);
    }
  }
  order(p, t, from, ci) {
    const g = this.game, d = this.data, pr = this.price(t);
    if (g.state.funds < pr) { g.toast(p, `Needs ${fmtMoney(pr)}.`); return; }
    const fs = FURNITURE[t].stars || 0; if (fs && (p.rec.inv.starbit || 0) < fs) { g.toast(p, `Needs ${fs} star fragments.`); return; }
    if (fs) p.give('starbit', -fs);
    g.state.funds -= pr; d.spent += pr;
    const at = p.borneoAt || this.at || p.loc, house = g.houses.owns(at) && g.houses.decorAt(at) ? at : 'home';
    d.orders.push({ t, house, day: g.state.day });
    g.audio.sfx('coin'); g.toast(p, `🛒 ${FURNITURE[t].name} ordered · −${fmtMoney(pr)} · arrives tomorrow`, 'money');
    const sel = p.dialog.sel; this.page(p, from, ci); p.dialog.sel = sel;
  }
  list(p, item, n, price) {
    const g = this.game, d = this.data;
    p.give(item, -n);
    const l = d.listings.find((x) => x.item === item && x.price === price); if (l) l.n += n; else d.listings.push({ item, n, price, day: g.state.day });
    g.audio.sfx('pickup'); g.toast(p, `Listed ${n}× ${ITEMS[item].name} on Borneo – it sells overnight.`);
    this.page(p, 'sell');
  }
  deliver(p, gig, hid) {
    const g = this.game, d = this.data, H = g.houses;
    const items = H.decorAt(hid).data.items, kinds = new Set(items.map((r) => r.t)).size;
    const stars = Math.min(5, 3.5 + kinds * 0.06 + (H.decorAt(hid).data.wallPat ? 0.4 : 0));
    const bonus = stars >= 4.8 ? Math.round(gig.pay * 0.25) : 0;
    g.state.funds += gig.pay + bonus; d.gigs.paid.push(gig.id); d.done[gig.id] = d.gigs.block;
    d.rating += stars; d.reviews++;
    g.audio.sfx('discover'); p.rec.xp.builder = (p.rec.xp.builder || 0) + 5;
    g.banner(p, `📸 ${gig.title}`, `${gig.who.split(',')[0]} loved it: ${'★'.repeat(Math.round(stars))} · +${fmtMoney(gig.pay + bonus)}${bonus ? ' (five-star bonus!)' : ''}`);
    g.share && g.share(p, `${p.name} finished a Borneo design gig: ${gig.title}.`);
    this.page(p, 'gigs');
  }
}
